package health

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func SetupHealthController(r *gin.Engine) {
	r.GET("health", getHealthy)
}

// @Summary Health
// @Description Health
// @Tags Health
// @Success 200
// @Router /health [get]
func getHealthy(ctx *gin.Context) {
	ctx.Status(http.StatusOK)
}
