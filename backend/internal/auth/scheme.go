package auth

import (
	"VuzLms/internal/user"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// Login

type UsernameLogin struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type FirstLastNameLogin struct {
	Firstname  string  `json:"firstname" binding:"required"`
	Lastname   string  `json:"lastname" binding:"required"`
	Platoon    *string `json:"platoon"`
	Department *string `json:"department"`
	Password   string  `json:"password" binding:"required"`
}

type LoginResponse struct {
	User  user.User `json:"user"`
	Token TokenPair `json:"token"`
	Roles []string  `json:"roles"`
}

// Register

type RegisterStudent struct {
	Firstname        string  `json:"firstname" binding:"required"`
	Lastname         string  `json:"lastname" binding:"required"`
	Platoon          string  `json:"platoon" binding:"required"`
	Department       *string `json:"department"`
	Password         string  `json:"password" binding:"required"`
	RepeatedPassword string  `json:"repeated_password" binding:"required"`
}

// Token

type TokenConfig struct {
	AccessTokenSecret  string
	RefreshTokenSecret string
	AccessTokenExpiry  time.Duration
	RefreshTokenExpiry time.Duration
}

type TokenPair struct {
	AccessToken  string    `json:"access_token"`
	RefreshToken string    `json:"refresh_token"`
	ExpiresAt    time.Time `json:"expires_at"`
}

type AccessTokenClaims struct {
	jwt.RegisteredClaims
}

type RefreshTokenClaims struct {
	jwt.RegisteredClaims
}

type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

type RefreshTokenResponse struct {
	Token TokenPair `json:"token"`
}
