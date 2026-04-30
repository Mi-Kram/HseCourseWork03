package student

type UpdateStudent struct {
	Username         *string `json:"username"`
	Firstname        *string `json:"firstname"`
	Lastname         *string `json:"lastname"`
	Platoon          *string `json:"platoon"`
	Department       *string `json:"department"`
	Password         *string `json:"password"`
	RepeatedPassword *string `json:"repeated_password"`
}
