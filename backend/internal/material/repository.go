package material

import (
	"VuzLms/internal/common"
	"database/sql"
	"errors"
	"fmt"
	"log/slog"
	"strings"
)

type materialRepository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) MaterialRepository {
	return &materialRepository{
		db: db,
	}
}

func (r materialRepository) GetMaterials(sectionID *string) ([]Section, []Material, error) {
	sections, err := r.getSections(sectionID)
	if err != nil {
		return nil, nil, err
	}

	materials, err := r.getMaterials(sectionID)
	if err != nil {
		return nil, nil, err
	}

	return sections, materials, err
}

func (r materialRepository) getSections(sectionID *string) ([]Section, error) {
	var args []any
	var query string

	if sectionID == nil {
		query = `SELECT id, name FROM sections WHERE parent_id IS NULL`
	} else {
		query = `SELECT id, name FROM sections WHERE parent_id = $1`
		args = []any{*sectionID}
	}

	rows, err := r.db.Query(query, args...)
	if err != nil {
		slog.Error("failed to query sections", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	sections := []Section{}
	for rows.Next() {
		section := Section{ParentID: sectionID}
		if err = rows.Scan(&section.ID, &section.Name); err != nil {
			slog.Error("failed to scan section", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}
		sections = append(sections, section)
	}

	if rows.Err() != nil {
		slog.Error("failed to query sections", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return sections, nil
}

func (r materialRepository) getMaterials(sectionID *string) ([]Material, error) {
	if sectionID == nil {
		return []Material{}, nil
	}

	rows, err := r.db.Query(`
		SELECT id, title, description, type, size FROM materials
		WHERE section_id = $1
	`, sectionID)
	if err != nil {
		slog.Error("failed to query materials", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	materials := []Material{}
	for rows.Next() {
		material := Material{SectionID: *sectionID}
		if err = rows.Scan(
			&material.ID, &material.Title, &material.Description,
			&material.Type, &material.Size,
		); err != nil {
			slog.Error("failed to scan material", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}
		materials = append(materials, material)
	}

	if rows.Err() != nil {
		slog.Error("failed to query materials", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return materials, nil
}

func (r materialRepository) GetMaterialInfo(materialID string) (*Material, error) {
	row := r.db.QueryRow(`
		SELECT id, title, description, type, size, section_id FROM materials
		WHERE id = $1
	`, materialID)

	var item Material
	if err := row.Scan(
		&item.ID, &item.Title, &item.Description, &item.Type, &item.Size, &item.SectionID,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, common.ErrNotFound
		}
		slog.Error("failed to scan material", "materialID", materialID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return &item, nil
}

func (r materialRepository) GetMaterialsIdRecursively(sectionID *string) ([]string, error) {
	query, args := strings.Builder{}, make([]any, 0, 1)
	query.Grow(300)

	query.WriteString(`
		WITH RECURSIVE ss AS (
			SELECT id, parent_id
			FROM sections
			WHERE id`,
	)

	if sectionID == nil {
		query.WriteString(` IS NULL`)
	} else {
		query.WriteString(` = $1`)
		args = append(args, *sectionID)
	}

	query.WriteString(`
			UNION ALL
			
			SELECT s.id, s.parent_id
			FROM sections s
			INNER JOIN ss ON s.parent_id = ss.id
		)
		SELECT id FROM materials
		WHERE section_id IN (
			SELECT id FROM ss
		)
	`)

	rows, err := r.db.Query(query.String(), args...)

	if err != nil {
		slog.Error("failed to query materials recursively", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	ids := []string{}
	var mId string
	for rows.Next() {
		if err = rows.Scan(&mId); err != nil {
			slog.Error("failed to scan material recursively", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}
		ids = append(ids, mId)
	}

	if rows.Err() != nil {
		slog.Error("failed to query materials recursively", "parent_id", common.StringOrDefault(sectionID, "<nil>"), "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return ids, nil
}

func (r materialRepository) GetSectionPath(sectionID string) ([]Section, error) {
	rows, err := r.db.Query(`
		WITH RECURSIVE paths AS (
			SELECT id, name, parent_id
			FROM sections
			WHERE id = $1

			UNION ALL

			SELECT s.id, s.name, s.parent_id
			FROM sections s
			JOIN paths p ON s.id = p.parent_id
		)
		SELECT id, name, parent_id FROM paths
	`, sectionID)

	if err != nil {
		slog.Error("failed to query sections recursively", "section_id", sectionID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	sections := []Section{}
	for rows.Next() {
		var section Section
		if err = rows.Scan(&section.ID, &section.Name, &section.ParentID); err != nil {
			slog.Error("failed to scan section recursively", "section_id", sectionID, "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}
		sections = append(sections, section)
	}

	if rows.Err() != nil {
		slog.Error("failed to query sections recursively", "section_id", sectionID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return sections, nil
}

func (r materialRepository) GetSectionById(sectionID string) (*Section, error) {
	row := r.db.QueryRow(`
		SELECT id, name, parent_id FROM sections
		WHERE id = $1
	`, sectionID)

	var item Section
	if err := row.Scan(&item.ID, &item.Name, &item.ParentID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, common.ErrNotFound
		}
		slog.Error("failed to scan section", "sectionID", sectionID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return &item, nil
}

func (r materialRepository) CreateSection(section *Section) error {
	row := r.db.QueryRow(`
		INSERT INTO sections(name, parent_id)
		VALUES ($1, $2)
		RETURNING id
	`, section.Name, section.ParentID)

	if err := row.Scan(&section.ID); err != nil {
		slog.Error("failed to create section", "name", section.Name, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}

func (r materialRepository) CreateMaterial(material *Material) error {
	row := r.db.QueryRow(`
		INSERT INTO materials(title, description, type, size, section_id)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id
	`, material.Title, material.Description, material.Type, material.Size, material.SectionID)

	if err := row.Scan(&material.ID); err != nil {
		slog.Error("failed to create material",
			"title", material.Title,
			"sectionID", material.SectionID,
			"type", material.Type,
			"size", material.Size,
			"error", err.Error(),
		)
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}

func (r materialRepository) DeleteSection(sectionID string) error {
	_, err := r.db.Exec(`
		DELETE FROM sections
		WHERE id = $1
	`, sectionID)

	if err != nil {
		slog.Error("failed to delete section", "sectionID", sectionID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}

func (r materialRepository) DeleteMaterials(materialsID ...string) error {
	if len(materialsID) == 0 {
		return nil
	}

	placeholders := make([]string, len(materialsID))
	args := make([]any, len(materialsID))

	for i, id := range materialsID {
		placeholders[i] = fmt.Sprintf("$%d", i+1)
		args[i] = id
	}

	query := fmt.Sprintf(`
		DELETE FROM materials WHERE id IN (%s)
	`, strings.Join(placeholders, ", "))

	if _, err := r.db.Exec(query, args...); err != nil {
		slog.Error("failed to delete material", "materialsID", materialsID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}
