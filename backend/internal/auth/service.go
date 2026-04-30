package auth

import (
	"VuzLms/internal/common"
	"VuzLms/internal/user"
	"errors"
	"log/slog"

	"golang.org/x/crypto/bcrypt"
)

type authService struct {
	userRepository user.UserRepository
	authRepository AuthRepository
	tokenService   TokenService
}

func NewService(
	userRepository user.UserRepository,
	authRepository AuthRepository,
	tokenService TokenService,
) AuthService {
	return &authService{
		userRepository: userRepository,
		authRepository: authRepository,
		tokenService:   tokenService,
	}
}

func (s authService) LoginByUsername(dto UsernameLogin) (*user.User, *TokenPair, error) {
	if err := validateUsernameLogin(&dto); err != nil {
		return nil, nil, err
	}

	user, err := s.authRepository.GetUserByUsernameLogin(dto)
	if err != nil {
		if errors.Is(err, common.ErrNotFound) {
			return nil, nil, common.ErrBadRequest
		}
		return nil, nil, err
	}

	return s.loginUser(user, dto.Password)
}

func (s authService) LoginByFirstLastName(dto FirstLastNameLogin) (*user.User, *TokenPair, error) {
	if err := validateFirstLastNameLogin(&dto); err != nil {
		return nil, nil, err
	}

	user, err := s.authRepository.GetUserByFirstLastNameLogin(dto)
	if err != nil {
		if errors.Is(err, common.ErrNotFound) {
			return nil, nil, common.ErrBadRequest
		}
		return nil, nil, err
	}

	return s.loginUser(user, dto.Password)
}

func (s authService) loginUser(usr *user.User, password string) (*user.User, *TokenPair, error) {
	if err := bcrypt.CompareHashAndPassword([]byte(usr.PasswordHash), []byte(password)); err != nil {
		return nil, nil, common.ErrBadRequest.WithMessage("invalid credentials")
	}

	slog.Info("Successful login", "userID", usr.ID)

	token, err := s.tokenService.GenerateTokenPair(usr.ID)
	if err != nil {
		return nil, nil, err
	}

	return usr, &token, nil
}

func (s authService) RegisterStudent(dto RegisterStudent) (*user.User, *TokenPair, error) {
	if err := validateRegisterStudent(dto); err != nil {
		return nil, nil, err
	}

	hashedPassword, err := common.HashPassword(dto.Password)
	if err != nil {
		return nil, nil, err
	}

	user := &user.User{
		Firstname:    &dto.Firstname,
		Lastname:     &dto.Lastname,
		Platoon:      &dto.Platoon,
		Department:   dto.Department,
		PasswordHash: hashedPassword,
	}

	if err := s.userRepository.CreateUser(user, []string{"student"}); err != nil {
		return nil, nil, err
	}

	slog.Info("student registered", "userID", user.ID)

	return s.loginUser(user, dto.Password)
}

func (s authService) RefreshToken(refreshToken string) (*TokenPair, error) {
	tokenPair, err := s.tokenService.RefreshTokenPair(refreshToken)
	if err != nil {
		return nil, err
	}

	return &tokenPair, nil
}
