package middleware

import (
	"VuzLms/internal/common"
	"errors"
	"log/slog"

	"github.com/gin-gonic/gin"
)

func HandleError(c *gin.Context) {
	c.Next()

	if err := c.Errors.Last(); err != nil {
		var appErr common.DefaultErrorResponse
		if errors.As(err, &appErr) {
			c.AbortWithStatusJSON(appErr.Status, appErr)
			return
		}

		slog.Error("unexpected error", "error", err)
		c.AbortWithStatusJSON(
			common.ErrInternalServerError.Status,
			common.ErrInternalServerError,
		)
	}
}
