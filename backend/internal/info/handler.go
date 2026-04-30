package info

import (
	"VuzLms/internal/context"
	"VuzLms/internal/middleware"
	"VuzLms/internal/user"
	"net/http"

	"github.com/gin-gonic/gin"

	_ "VuzLms/internal/common"
)

type MeInfo struct {
	User  *user.User `json:"user"`
	Roles []string   `json:"roles"`
}

func SetupInfoController(r *gin.Engine) {
	r.GET("/api/auth/me", middleware.CheckAuthAccessMiddleware(), getMeInfo)
}

// @Summary Get Current User Info
// @Description Get Current User Info
// @Tags Auth
// @Security BearerAuth
// @Produce json
// @Success 200 {object} MeInfo
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 401 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/auth/me [get]
func getMeInfo(c *gin.Context) {
	c.JSON(http.StatusOK, MeInfo{
		User:  context.GetUser(c),
		Roles: context.GetUserRoles(c),
	})
}
