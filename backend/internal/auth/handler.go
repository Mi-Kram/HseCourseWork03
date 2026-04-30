package auth

import (
	"VuzLms/internal/common"
	"VuzLms/internal/user"
	"net/http"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	authService AuthService
	userService user.UserService
}

func NewHandler(r *gin.Engine, authService AuthService, userService user.UserService) AuthHandler {
	h := AuthHandler{
		authService: authService,
		userService: userService,
	}

	g := r.Group("/api/auth")
	{
		g.POST("login-username", h.loginByUsername)
		g.POST("login-first-last-name", h.loginByFirstLastName)
		g.POST("refresh-token", h.refreshToken)
		g.POST("register-student", h.registerStudent)
	}

	return h
}

// @Summary Login user
// @Description Login user by username
// @Tags Auth
// @Accept json
// @Produce json
// @Param data body UsernameLogin true "Creadentials"
// @Success 200 {object} LoginResponse
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/auth/login-username [post]
func (h AuthHandler) loginByUsername(c *gin.Context) {
	var request UsernameLogin

	if err := c.ShouldBindJSON(&request); err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	user, token, err := h.authService.LoginByUsername(request)
	if err != nil {
		c.Error(err)
		return
	}

	roles, err := h.userService.GetUserRolesById(user.ID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, LoginResponse{
		User:  *user,
		Token: *token,
		Roles: roles,
	})
}

// @Summary Login user
// @Description Login user by firstname and lastname
// @Tags Auth
// @Accept json
// @Produce json
// @Param data body FirstLastNameLogin true "Creadentials"
// @Success 200 {object} LoginResponse
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/auth/login-first-last-name [post]
func (h AuthHandler) loginByFirstLastName(c *gin.Context) {
	var request FirstLastNameLogin

	if err := c.ShouldBindJSON(&request); err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	user, token, err := h.authService.LoginByFirstLastName(request)
	if err != nil {
		c.Error(err)
		return
	}

	roles, err := h.userService.GetUserRolesById(user.ID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, LoginResponse{
		User:  *user,
		Token: *token,
		Roles: roles,
	})
}

// @Summary Refresh Token
// @Description Refresh Token
// @Tags Auth
// @Accept json
// @Produce json
// @Param data body RefreshTokenRequest true "RefreshTokenRequest"
// @Success 200 {object} RefreshTokenResponse
// @Failure 400 {object} common.DefaultErrorResponse
// @Router /api/auth/refresh-token [post]
func (h AuthHandler) refreshToken(c *gin.Context) {
	var request RefreshTokenRequest

	if err := c.ShouldBindJSON(&request); err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	tokenPair, err := h.authService.RefreshToken(request.RefreshToken)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, RefreshTokenResponse{
		Token: *tokenPair,
	})
}

// @Summary Register Student
// @Description Register Student
// @Tags Auth
// @Accept json
// @Produce json
// @Param data body RegisterStudent true "Creadentials"
// @Success 200 {object} LoginResponse
// @Failure 400 {object} common.DefaultErrorResponse
// @Failure 500 {object} common.DefaultErrorResponse
// @Router /api/auth/register-student [post]
func (h AuthHandler) registerStudent(c *gin.Context) {
	var request RegisterStudent

	if err := c.ShouldBindJSON(&request); err != nil {
		c.Error(common.ErrBadRequest.WithMessage(err.Error()))
		return
	}

	user, token, err := h.authService.RegisterStudent(request)
	if err != nil {
		c.Error(err)
		return
	}

	roles, err := h.userService.GetUserRolesById(user.ID)
	if err != nil {
		c.Error(err)
		return
	}

	c.JSON(http.StatusOK, LoginResponse{
		User:  *user,
		Token: *token,
		Roles: roles,
	})
}
