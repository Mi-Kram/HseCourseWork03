package student

import "VuzLms/internal/user"

type StudentService interface {
	GetStudents() ([]user.User, error)
	GetStudentById(studentID string) (*user.User, error)

	UpdateStudent(studentID string, student UpdateStudent) (*user.User, error)
	DeleteStudent(studentID string) error
}
