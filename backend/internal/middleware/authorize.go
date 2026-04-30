package middleware

import (
	"VuzLms/internal/auth"
	"VuzLms/internal/common"
	"VuzLms/internal/context"
	"VuzLms/internal/user"
	"strings"

	"github.com/gin-gonic/gin"
)

type AuthorizeMiddleware struct {
	tokenService auth.TokenService
	userService  user.UserService
}

func NewAuthorizeMiddleware(
	tokenService auth.TokenService,
	userService user.UserService,
) AuthorizeMiddleware {
	return AuthorizeMiddleware{
		tokenService: tokenService,
		userService:  userService,
	}
}

func extractAccessToken(c *gin.Context) (string, error) {
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		return "", common.ErrUnauthorized
	}

	parts := strings.Split(authHeader, " ")
	if len(parts) != 2 || parts[0] != "Bearer" {
		return "", common.ErrUnauthorized.WithMessage("invalid authorization header")
	}

	return parts[1], nil
}

func (m AuthorizeMiddleware) Authorize(c *gin.Context) {
	var userClaims *auth.AccessTokenClaims
	var err error

	// Extract access token from headers
	accessToken, err := extractAccessToken(c)
	if err != nil {
		context.SetAuthError(c, err)
		c.Next()
		return
	}

	// Validate access token
	if userClaims, err = m.tokenService.ValidateAccessToken(accessToken); err != nil {
		context.SetAuthError(c, common.ErrUnauthorized.WithError(err))
		c.Next()
		return
	}
	context.SetUserID(c, userClaims.Subject)

	// Get user by token data
	user, err := m.userService.GetUserById(userClaims.Subject)
	if err != nil {
		context.SetAuthError(c, common.ErrUnauthorized.WithError(err))
		c.Next()
		return
	}
	context.SetUser(c, user)

	// Get user roles
	roles, err := m.userService.GetUserRolesById(userClaims.Subject)
	if err != nil {
		context.SetAuthError(c, common.ErrUnauthorized.WithError(err))
		c.Next()
		return
	}
	context.SetUserRoles(c, roles)

	c.Next()
}
