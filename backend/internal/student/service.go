package student

import (
	"VuzLms/internal/common"
	"VuzLms/internal/user"
	"slices"
)

type studentService struct {
	userService    user.UserService
	userRepository user.UserRepository
}

func NewService(userService user.UserService, userRepository user.UserRepository) StudentService {
	return &studentService{
		userService:    userService,
		userRepository: userRepository,
	}
}

func (s studentService) GetStudents() ([]user.User, error) {
	return s.userRepository.GetUsersByRole("student")
}

func (s studentService) GetStudentById(studentID string) (*user.User, error) {
	if err := s.checkStudentRole(studentID); err != nil {
		return nil, err
	}

	return s.userRepository.GetUserById(studentID)
}

func (s studentService) checkStudentRole(studentID string) error {
	roles, err := s.userRepository.GetUserRolesById(studentID)
	if err != nil {
		return err
	}

	if !slices.Contains(roles, "student") {
		return common.ErrNotFound
	}

	return nil
}

func (s studentService) UpdateStudent(studentID string, dto UpdateStudent) (*user.User, error) {
	if err := s.checkStudentRole(studentID); err != nil {
		return nil, err
	}

	if err := validateUpdateStudent(dto); err != nil {
		return nil, err
	}

	usr, err := s.userRepository.GetUserById(studentID)
	if err != nil {
		return nil, err
	}

	if dto.Username != usr.Username {
		usr.Username = dto.Username
	}
	if dto.Firstname != usr.Firstname {
		usr.Firstname = dto.Firstname
	}
	if dto.Lastname != usr.Lastname {
		usr.Lastname = dto.Lastname
	}
	if dto.Platoon != usr.Platoon {
		usr.Platoon = dto.Platoon
	}
	if dto.Department != usr.Department {
		usr.Department = dto.Department
	}
	if dto.Password != nil {
		usr.PasswordHash, err = common.HashPassword(*dto.Password)
		if err != nil {
			return nil, err
		}
	}

	if err = s.userRepository.UpdateUser(usr); err != nil {
		return nil, err
	}

	return usr, nil
}

func (s studentService) DeleteStudent(studentID string) error {
	if err := s.checkStudentRole(studentID); err != nil {
		return err
	}
	return s.userRepository.DeleteUser(studentID)
}
