package context

import (
	"VuzLms/internal/common"
	"VuzLms/internal/user"
	"log/slog"

	"github.com/gin-gonic/gin"
)

const (
	contextUser          = "user"
	contextUserID        = "user-id"
	contextUserRoles     = "user-roles"
	contextAuthErrorData = "auth-error-data"
)

func SetUser(c *gin.Context, usr *user.User) {
	c.Set(contextUser, usr)
}

func SetUserID(c *gin.Context, id string) {
	c.Set(contextUserID, id)
}

func SetUserRoles(c *gin.Context, roles []string) {
	c.Set(contextUserRoles, roles)
}

func SetAuthError(c *gin.Context, err error) {
	if appErr, ok := err.(common.DefaultErrorResponse); ok {
		c.Set(contextAuthErrorData, appErr)
		return
	}

	c.Set(contextAuthErrorData, common.ErrInternalServerError.WithError(err))
}

func GetUser(c *gin.Context) *user.User {
	obj, exists := c.Get(contextUser)
	if !exists {
		return nil
	}

	if usr, ok := obj.(*user.User); ok {
		return usr
	}
	return nil
}

func GetUserID(c *gin.Context) string {
	return c.GetString(contextUserID)
}

func GetUserRoles(c *gin.Context) []string {
	return c.GetStringSlice(contextUserRoles)
}

func GetAuthError(c *gin.Context) *common.DefaultErrorResponse {
	obj, exists := c.Get(contextAuthErrorData)
	if !exists {
		return nil
	}

	if appErr, ok := obj.(common.DefaultErrorResponse); ok {
		return &appErr
	}

	if err, ok := obj.(error); ok {
		slog.Warn("unexpected error", "error", err.Error())
		resErr := common.ErrInternalServerError.WithError(err)
		return &resErr
	}

	slog.Warn("unexpected object error", "object", obj)
	resErr := common.ErrInternalServerError
	return &resErr
}
