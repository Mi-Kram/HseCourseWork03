package common

import (
	"log/slog"

	"golang.org/x/crypto/bcrypt"
)

func HashPassword(pwd string) (string, error) {
	hashedPasswordBytes, err := bcrypt.GenerateFromPassword([]byte(pwd), bcrypt.DefaultCost)
	if err != nil {
		slog.Error("failed to hash password", "value", pwd, "error", err.Error())
		return "", ErrBadRequest.WithError(err)
	}
	return string(hashedPasswordBytes), nil
}

func StringOrDefault(s *string, defaultStr string) string {
	if s == nil {
		return defaultStr
	}
	return *s
}
