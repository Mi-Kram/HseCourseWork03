package statistics

import "time"

type MaterialView struct {
	UserID     string    `json:"user_id"`
	MaterialID string    `json:"material_id"`
	ViewedAt   time.Time `json:"viewed_at"`
	FirstView  time.Time `json:"first_view"`
	LastView   time.Time `json:"last_view"`
	ViewsCount int       `json:"views_count"`
}

type MaterialViewByUserResponse struct {
	MaterialID    string    `json:"material_id"`
	MaterialTitle string    `json:"material_title"`
	ViewedAt      time.Time `json:"viewed_at"`
	FirstView     time.Time `json:"first_view"`
	LastView      time.Time `json:"last_view"`
	ViewsCount    int       `json:"views_count"`
}

type NewMaterialView struct {
	UserID     string
	MaterialID string
	ViewedAt   time.Time
}
