package statistics

import (
	"VuzLms/internal/middleware"
	"net/http"

	"github.com/gin-gonic/gin"
)

type StatisticsHandler struct {
	service StatisticsService
}

func NewHandler(r *gin.Engine, service StatisticsService) StatisticsHandler {
	h := StatisticsHandler{
		service: service,
	}

	g := r.Group("/api/stats")
	{
		g.GET("material_views/:user_id", middleware.CheckAuthAccessMiddleware("admin"), h.getMaterialViews)
	}

	return h
}

// @Summary Get Material Views
// @Description Get Material Views By UserID
// @Tags Stats
// @Security BearerAuth
// @Param user_id path string true "user_id"
// @Produce json
// @Success 200 {array} MaterialViewByUserResponse
// @Router /api/stats/material_views/{user_id} [get]
func (h StatisticsHandler) getMaterialViews(c *gin.Context) {
	userID := c.Param("user_id")

	res, err := h.service.GetMaterialsViewsByUserID(userID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, res)
}
