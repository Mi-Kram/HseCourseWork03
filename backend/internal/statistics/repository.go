package statistics

import (
	"VuzLms/internal/common"
	"database/sql"
	"log/slog"
	"time"
)

type statisticsRepository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) StatisticsRepository {
	return &statisticsRepository{
		db: db,
	}
}

func (r *statisticsRepository) GetMaterialsViewsByUserID(userID string) ([]MaterialViewByUserResponse, error) {
	rows, err := r.db.Query(`
		SELECT
			m.id, m.title,
			v.viewed_at, v.first_view, v.last_view, v.views_count
		FROM material_views v
		JOIN materials m ON v.material_id = m.id
		WHERE v.user_id = $1
	`, userID)
	if err != nil {
		slog.Error("failed to query material_views", "userID", userID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	views := []MaterialViewByUserResponse{}
	for rows.Next() {
		var view MaterialViewByUserResponse
		var firstView, lastView string

		if err = rows.Scan(
			&view.MaterialID, &view.MaterialTitle, &view.ViewedAt,
			&firstView, &lastView, &view.ViewsCount,
		); err != nil {
			slog.Error("failed to scan material_view", "userID", userID, "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}

		view.FirstView, _ = time.Parse("15:04:05", firstView)
		view.LastView, _ = time.Parse("15:04:05", lastView)
		views = append(views, view)
	}

	if rows.Err() != nil {
		slog.Error("failed to query material_views", "userID", userID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return views, nil
}

func (r *statisticsRepository) StoreMaterialView(view NewMaterialView) error {
	view.ViewedAt = view.ViewedAt.UTC()

	_, err := r.db.Exec(`
		INSERT INTO material_views
			(user_id, material_id, viewed_at, first_view, last_view, views_count)
		VALUES 
			($1, $2, $3::DATE, $4, $5, $6)
		ON CONFLICT (user_id, material_id, viewed_at)
		DO UPDATE SET
			first_view  = LEAST(material_views.first_view, EXCLUDED.first_view),
			last_view   = GREATEST(material_views.last_view, EXCLUDED.last_view),
			views_count = material_views.views_count+1
	`, view.UserID, view.MaterialID, view.ViewedAt,
		view.ViewedAt, view.ViewedAt, 1)

	if err != nil {
		slog.Error("failed to store material view",
			"userID", view.UserID,
			"materialID", view.MaterialID,
			"viewedAt", view.ViewedAt,
			"error", err.Error(),
		)
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}
