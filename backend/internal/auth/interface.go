package auth

import (
	"VuzLms/internal/user"
)

type AuthService interface {
	LoginByUsername(dto UsernameLogin) (*user.User, *TokenPair, error)
	LoginByFirstLastName(dto FirstLastNameLogin) (*user.User, *TokenPair, error)
	RegisterStudent(dto RegisterStudent) (*user.User, *TokenPair, error)
	RefreshToken(refreshToken string) (*TokenPair, error)
}

type AuthRepository interface {
	GetUserByUsernameLogin(dto UsernameLogin) (*user.User, error)
	GetUserByFirstLastNameLogin(dto FirstLastNameLogin) (*user.User, error)
}

type TokenService interface {
	GenerateTokenPair(userID string) (TokenPair, error)

	ValidateAccessToken(tokenString string) (*AccessTokenClaims, error)
	ValidateRefreshToken(tokenString string) (*RefreshTokenClaims, error)

	RefreshTokenPair(refreshTokenString string) (TokenPair, error)
}
