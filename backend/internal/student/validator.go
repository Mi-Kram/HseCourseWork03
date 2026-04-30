package student

import (
	"VuzLms/internal/common"
	"strings"
)

func trimStringPtr(s *string) *string {
	if s == nil {
		return nil
	}

	if ss := strings.TrimSpace(*s); ss != "" {
		return &ss
	}

	return nil
}

func validateUpdateStudent(dto UpdateStudent) error {
	dto.Username = trimStringPtr(dto.Username)
	dto.Firstname = trimStringPtr(dto.Firstname)
	dto.Lastname = trimStringPtr(dto.Lastname)
	dto.Platoon = trimStringPtr(dto.Platoon)
	dto.Department = trimStringPtr(dto.Department)

	if dto.Password != nil {
		if len(strings.TrimSpace(*dto.Password)) != len(*dto.Password) {
			return common.ErrBadRequest.WithMessage("password: spaces at the edges are not allowed")
		}

		if len(*dto.Password) < 4 {
			return common.ErrBadRequest.WithMessage("password is too short")
		}

		if dto.RepeatedPassword == nil || *dto.Password != *dto.RepeatedPassword {
			return common.ErrBadRequest.WithMessage("passwords are different")
		}
	}

	if dto.Username == nil {
		if dto.Firstname == nil || dto.Lastname == nil || dto.Platoon == nil {
			return common.ErrBadRequest.WithMessage("invalid credentials")
		}

		if len(*dto.Firstname) < 2 {
			return common.ErrBadRequest.WithMessage("firstname is too short")
		}

		if len(*dto.Lastname) < 2 {
			return common.ErrBadRequest.WithMessage("lastname is too short")
		}
	} else {
		if len(*dto.Username) <= 2 {
			return common.ErrBadRequest.WithMessage("username is too short")
		}
	}

	return nil
}
