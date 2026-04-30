package student

import (
	"VuzLms/internal/common"
	"VuzLms/internal/middleware"
	"VuzLms/internal/user"
	"net/http"

	"github.com/gin-gonic/gin"
)

type StudentHandler struct {
	service StudentService
}

func NewHandler(r *gin.Engine, service StudentService) StudentHandler {
	h := StudentHandler{
		service: service,
	}

	g := r.Group("/api/students")
	{
		g.GET("", middleware.CheckAuthAccessMiddleware("admin"), h.getStudents)
		g.GET(":student_id", middleware.CheckAuthAccessMiddleware("admin"), h.getStudent)

		g.PUT(":student_id", middleware.CheckAuthAccessMiddleware("admin"), h.updateStudent)
		g.DELETE(":student_id", middleware.CheckAuthAccessMiddleware("admin"), h.deleteStudent)
	}

	return h
}

// @Summary Get Students
// @Description Get Students
// @Tags Students
// @Security BearerAuth
// @Produce json
// @Success 200 {array} user.User
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/students [get]
func (h StudentHandler) getStudents(c *gin.Context) {
	var students []user.User
	var err error

	students, err = h.service.GetStudents()
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, students)
}

// @Summary Get Student
// @Description Get Student
// @Tags Students
// @Security BearerAuth
// @Param student_id path string true "student_id"
// @Produce json
// @Success 200 {object} user.User
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/students/{student_id} [get]
func (h StudentHandler) getStudent(c *gin.Context) {
	studentID := c.Param("student_id")

	student, err := h.service.GetStudentById(studentID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, student)
}

// @Summary Update Student
// @Description Update Student
// @Tags Students
// @Security BearerAuth
// @Param student_id path string true "student_id"
// @Param data body UpdateStudent true "UpdateStudent"
// @Produce json
// @Success 200 {object} user.User
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/students/{student_id} [put]
func (h StudentHandler) updateStudent(c *gin.Context) {
	studentID := c.Param("student_id")

	var studentDTO UpdateStudent
	if err := c.ShouldBind(&studentDTO); err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	usr, err := h.service.UpdateStudent(studentID, studentDTO)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, usr)
}

// @Summary Delete Student
// @Description Delete Student
// @Tags Students
// @Security BearerAuth
// @Param student_id path string true "student_id"
// @Produce json
// @Success 200
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/students/{student_id} [delete]
func (h StudentHandler) deleteStudent(c *gin.Context) {
	studentID := c.Param("student_id")

	if err := h.service.DeleteStudent(studentID); err != nil {
		c.Error(err)
		return
	}

	c.Status(http.StatusOK)
}
