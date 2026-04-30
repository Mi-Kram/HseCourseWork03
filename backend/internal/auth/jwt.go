package auth

import (
	"VuzLms/internal/common"
	"fmt"
	"log/slog"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type jwtTokenService struct {
	config TokenConfig
}

func NewJwtTokenService(cfg TokenConfig) TokenService {
	return &jwtTokenService{
		config: cfg,
	}
}

func (s jwtTokenService) GenerateTokenPair(userID string) (TokenPair, error) {
	accessToken, expiresAt, err := s.generateAccessToken(userID)
	if err != nil {
		slog.Error("failed to generate access token", "userID", userID, "error", err)
		return TokenPair{}, common.ErrInternalServerError.WithError(err)
	}

	refreshToken, _, err := s.generateRefreshToken(userID)
	if err != nil {
		slog.Error("failed to generate refresh token", "userID", userID, "error", err)
		return TokenPair{}, common.ErrInternalServerError.WithError(err)
	}

	return TokenPair{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		ExpiresAt:    expiresAt,
	}, nil
}

func (s jwtTokenService) generateAccessToken(userID string) (string, time.Time, error) {
	expiry := time.Now().Add(s.config.AccessTokenExpiry)

	claims := AccessTokenClaims{
		jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expiry),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "lms-app",
			Subject:   userID,
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signedToken, err := token.SignedString([]byte(s.config.AccessTokenSecret))
	if err != nil {
		return "", time.Time{}, err
	}

	return signedToken, expiry, nil
}

func (s jwtTokenService) generateRefreshToken(userID string) (string, time.Time, error) {
	expiry := time.Now().Add(s.config.RefreshTokenExpiry)

	claims := RefreshTokenClaims{
		jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expiry),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "lms-app",
			Subject:   userID,
		}}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signedToken, err := token.SignedString([]byte(s.config.RefreshTokenSecret))
	if err != nil {
		return "", time.Time{}, err
	}

	return signedToken, expiry, nil
}

func (s jwtTokenService) ValidateAccessToken(tokenString string) (*AccessTokenClaims, error) {
	token, err := jwt.ParseWithClaims(
		tokenString,
		&AccessTokenClaims{},
		func(token *jwt.Token) (any, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				slog.Error("unexpected signing method", "alg", token.Header["alg"])
				err := fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
				return nil, common.ErrInternalServerError.WithError(err)
			}
			return []byte(s.config.AccessTokenSecret), nil
		},
		jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Name}),
	)

	if err != nil {
		slog.Warn("invalid access token", "error", err.Error())
		return nil, common.ErrUnauthorized.WithMessage("invalid access token").WithError(err)
	}

	claims, ok := token.Claims.(*AccessTokenClaims)
	if !ok || !token.Valid {
		slog.Warn("invalid access token claims")
		return nil, common.ErrUnauthorized.WithMessage("invalaid token")
	}

	return claims, nil
}

func (s jwtTokenService) ValidateRefreshToken(tokenString string) (*RefreshTokenClaims, error) {
	token, err := jwt.ParseWithClaims(
		tokenString,
		&RefreshTokenClaims{},
		func(token *jwt.Token) (any, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				slog.Error("unexpected signing method", "alg", token.Header["alg"])
				err := fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
				return nil, common.ErrInternalServerError.WithError(err)
			}
			return []byte(s.config.RefreshTokenSecret), nil
		},
		jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Name}),
	)

	if err != nil {
		slog.Warn("invalid refresh token", "error", err.Error())
		return nil, common.ErrUnauthorized.WithMessage("invalid refresh token").WithError(err)
	}

	claims, ok := token.Claims.(*RefreshTokenClaims)
	if !ok || !token.Valid {
		slog.Warn("invalid refresh token claims")
		return nil, common.ErrUnauthorized.WithMessage("invalid refresh token claims")
	}

	return claims, nil
}

func (s jwtTokenService) RefreshTokenPair(refreshTokenString string) (TokenPair, error) {
	refreshClaims, err := s.ValidateRefreshToken(refreshTokenString)
	if err != nil {
		return TokenPair{}, err
	}

	return s.GenerateTokenPair(refreshClaims.Subject)
}
