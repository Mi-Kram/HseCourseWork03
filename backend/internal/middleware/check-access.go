package middleware

import (
	"VuzLms/internal/common"
	"VuzLms/internal/context"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CheckAuthAccessMiddleware(allowedRoles ...string) func(c *gin.Context) {
	return func(c *gin.Context) {
		// Check if identification is failed
		if err := context.GetAuthError(c); err != nil {
			c.AbortWithStatusJSON(err.Status, *err)
			return
		}

		// Check roles
		if requireAnyAllowedRoles(c, allowedRoles...) {
			c.Next()
			return
		}

		// If roles do not match, abort request
		c.AbortWithStatusJSON(http.StatusForbidden, common.ErrForbidden)
	}
}

func requireAnyAllowedRoles(c *gin.Context, allowedRoles ...string) bool {
	if len(allowedRoles) == 0 {
		return true
	}

	roles := context.GetUserRoles(c)
	for _, allowed := range allowedRoles {
		for _, role := range roles {
			if allowed == role {
				return true
			}
		}
	}

	return false
}
