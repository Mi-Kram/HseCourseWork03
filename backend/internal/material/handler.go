package material

import (
	"VuzLms/internal/common"
	"VuzLms/internal/context"
	"VuzLms/internal/file"
	"VuzLms/internal/middleware"
	"VuzLms/internal/statistics"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

type MaterialHandler struct {
	service MaterialService
	stat    statistics.StatisticsService
}

func NewHandler(r *gin.Engine, service MaterialService, stat statistics.StatisticsService) MaterialHandler {
	h := MaterialHandler{
		service: service,
		stat:    stat,
	}

	g1 := r.Group("/api/items")
	{
		g1.GET("", middleware.CheckAuthAccessMiddleware(), h.getRootMaterials)
		g1.GET(":section_id", middleware.CheckAuthAccessMiddleware(), h.getMaterials)
	}

	g2 := r.Group("/api/materials")
	{
		g2.GET(":material_id", middleware.CheckAuthAccessMiddleware(), h.getMaterialInfo)
		g2.GET(":material_id/content", middleware.CheckAuthAccessMiddleware(), h.getMaterialContent)

		g2.POST("", middleware.CheckAuthAccessMiddleware("admin"), h.createMaterial)

		g2.DELETE(":material_id", middleware.CheckAuthAccessMiddleware("admin"), h.deleteMaterial)
	}

	g3 := r.Group("/api/sections")
	{
		g3.GET(":section_id/path", middleware.CheckAuthAccessMiddleware(), h.getSectionPaths)

		g3.POST("", middleware.CheckAuthAccessMiddleware("admin"), h.createSection)
		g3.DELETE(":section_id", middleware.CheckAuthAccessMiddleware("admin"), h.deleteSection)
	}

	return h
}

// @Summary Get Root Materials
// @Description Get Root Materials
// @Tags Materials Items
// @Security BearerAuth
// @Produce json
// @Success 200 {object} GetMaterialsResponse
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/items [get]
func (h MaterialHandler) getRootMaterials(c *gin.Context) {
	h.getMaterialItems(c, nil)
}

// @Summary Get Materials
// @Description Get Materials
// @Tags Materials Items
// @Security BearerAuth
// @Param section_id path string true "Path to materials"
// @Produce json
// @Success 200 {object} GetMaterialsResponse
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/items/{section_id} [get]
func (h MaterialHandler) getMaterials(c *gin.Context) {
	sectionID := c.Param("section_id")
	h.getMaterialItems(c, &sectionID)
}

func (h MaterialHandler) getMaterialItems(c *gin.Context, sectionID *string) {
	sections, materials, err := h.service.GetMaterials(sectionID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, GetMaterialsResponse{
		Sections:  sections,
		Materials: materials,
	})
}

// @Summary Get Material Info
// @Description Get Material Info
// @Tags Materials Data
// @Security BearerAuth
// @Param material_id path string true "Path to material"
// @Produce json
// @Success 200 {object} Material
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/materials/{material_id} [get]
func (h MaterialHandler) getMaterialInfo(c *gin.Context) {
	materialID := c.Param("material_id")

	material, err := h.service.GetMaterialInfo(materialID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, material)
}

// @Summary Get Material Content
// @Description Get Material Content
// @Tags Materials Data
// @Security BearerAuth
// @Param material_id path string true "Path to material"
// @Produce application/octet-stream
// @Success 200 {file} byte
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/materials/{material_id}/content [get]
func (h MaterialHandler) getMaterialContent(c *gin.Context) {
	materialID := c.Param("material_id")
	now := time.Now()

	content, err := h.service.GetMaterialContent(materialID)
	if err != nil {
		c.Error(err)
		return
	}
	defer content.Close()

	c.Header("Content-Type", "application/octet-stream")
	if _, err = io.Copy(c.Writer, content); err != nil {
		c.Error(err)
		return
	}

	h.stat.StoreMaterialView(statistics.NewMaterialView{
		UserID:     context.GetUserID(c),
		MaterialID: materialID,
		ViewedAt:   now,
	})
}

// @Summary Create Material
// @Description Create Material
// @Tags Materials Files
// @Security BearerAuth
// @Accept multipart/form-data
// @Produce json
// @Param title formData string true "Title"
// @Param description formData string false "Description"
// @Param type formData MaterialType true "Type"
// @Param section_id formData string true "SectionID"
// @Param content formData file true "File"
// @Success 200 {object} Material
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/materials [post]
func (h MaterialHandler) createMaterial(c *gin.Context) {
	var dto CreateMaterialRequest
	if err := c.ShouldBind(&dto); err != nil {
		c.Error(err)
		return
	}

	material, err := validateCreateMaterialRequest(dto)
	if err != nil {
		c.Error(err)
		return
	}

	contentHeader, err := c.FormFile("content")
	if err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	if contentHeader.Size > 1024*1024*1024 { // 1 Gb
		c.Error(common.ErrBadRequest.WithMessage("file is too large"))
		return
	}

	material.Size = contentHeader.Size
	checkTitleExtension(material, contentHeader.Filename)

	slog.Info("Uploading file",
		"title", material.Title,
		"type", material.Type,
		"sectionID", material.SectionID,
		"file_size", contentHeader.Size,
	)

	contentFile, err := contentHeader.Open()
	if err != nil {
		slog.Error("failed to open form file", "error", err.Error())
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}
	defer contentFile.Close()

	metadata := file.FileMetadata{
		Filename:      contentHeader.Filename,
		ContentType:   getContentType(contentHeader.Filename, material.Type),
		ContentLength: contentHeader.Size,
	}

	if err := h.service.CreateMaterial(material, contentFile, metadata); err != nil {
		c.Error(err)
		return
	}
	c.JSON(http.StatusOK, material)
}

func getContentType(filename string, materialType MaterialType) string {
	filename = strings.ToLower(filename)

	switch materialType {
	case MaterialTypeImage:
		if strings.HasSuffix(filename, ".jpg") || strings.HasSuffix(filename, ".jpeg") {
			return "image/jpeg"
		}
		if strings.HasSuffix(filename, "webp") {
			return "image/webp"
		}
		if strings.HasSuffix(filename, "svg") {
			return "image/svg+xml"
		}
		return "image/png"
	case MaterialTypePdf:
		return "application/pdf"
	case MaterialTypeVideo:
		return "video/mp4"
	case MaterialTypeStaticTest:
		return "text/html"
	}

	return ""
}

// @Summary Delete Material
// @Description Delete Material
// @Tags Materials Files
// @Security BearerAuth
// @Param material_id path string true "Path to material"
// @Success 200
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/materials/{material_id} [delete]
func (h MaterialHandler) deleteMaterial(c *gin.Context) {
	materialID := c.Param("material_id")

	if err := h.service.DeleteMaterial(materialID); err != nil {
		c.Error(err)
		return
	}

	c.Status(http.StatusOK)
}

// @Summary Get Section Paths
// @Description Get Section Paths
// @Tags Materials Sections
// @Security BearerAuth
// @Produce json
// @Success 200 {array} Section
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/sections/{section_id}/path [get]
func (h MaterialHandler) getSectionPaths(c *gin.Context) {
	sectionID := c.Param("section_id")

	sections, err := h.service.GetSectionPath(sectionID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, sections)
}

// @Summary Create Section
// @Description Create Section
// @Tags Materials Sections
// @Security BearerAuth
// @Accept json
// @Produce json
// @Param data body CreateSectionRequest true "CreateSectionRequest"
// @Success 200 {object} Section
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/sections [post]
func (h MaterialHandler) createSection(c *gin.Context) {
	var sectionDTO CreateSectionRequest
	if err := c.ShouldBind(&sectionDTO); err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	section, err := validateCreateSectionRequest(sectionDTO)
	if err != nil {
		c.Error(err)
		return
	}

	if err := h.service.CreateSection(section); err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, section)
}

// @Summary Delete Section
// @Description Delete Section
// @Tags Materials Sections
// @Security BearerAuth
// @Param section_id path string true "Path to section"
// @Success 200
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/sections/{section_id} [delete]
func (h MaterialHandler) deleteSection(c *gin.Context) {
	sectionID := c.Param("section_id")

	if err := h.service.DeleteSection(sectionID); err != nil {
		c.Error(err)
		return
	}

	c.Status(http.StatusOK)
}
