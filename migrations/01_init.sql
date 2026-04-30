
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE roles (
    name            VARCHAR(50) NOT NULL PRIMARY KEY,
    description     TEXT
);

CREATE TABLE users (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    username        VARCHAR(100)    DEFAULT NULL,
    firstname       VARCHAR(100),
    lastname        VARCHAR(100),
    platoon         VARCHAR(30),
    department      VARCHAR(30),
    password_hash   VARCHAR(255)    NOT NULL
);

CREATE TABLE users_roles (
    user_id UUID,
    role    VARCHAR(50) NOT NULL,
    
    PRIMARY KEY(role, user_id),

    CONSTRAINT fk_users_roles_role
        FOREIGN KEY (role)
        REFERENCES roles (name)
        ON DELETE CASCADE,

    CONSTRAINT fk_users_roles_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE CASCADE
);

CREATE TABLE sections (
    id          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(255)    NOT NULL,
    parent_id   UUID            NULL DEFAULT NULL,

    CONSTRAINT fk_section_parent
        FOREIGN KEY (parent_id)
        REFERENCES sections (id)
        ON DELETE CASCADE,

    CONSTRAINT check_section_name
        CHECK (name != '')
);

CREATE TABLE materials (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(255)    NOT NULL,
    description     TEXT,
    type            VARCHAR(50)     NOT NULL,
    size            BIGINT          NOT NULL,
    section_id      UUID            NOT NULL,

    CONSTRAINT fk_material_section
        FOREIGN KEY (section_id)
        REFERENCES sections (id)
        ON DELETE CASCADE,

    CONSTRAINT check_material_type
        CHECK (type IN ('pdf', 'video', 'image', 'statictest')),

    CONSTRAINT check_material_size
        CHECK (size >= 0),

    CONSTRAINT check_material_title
        CHECK (title != '')
);

CREATE TABLE material_views (
    user_id         UUID,
    material_id     UUID,
    viewed_at       DATE NOT NULL DEFAULT CURRENT_DATE,

    first_view      TIME        WITHOUT TIME ZONE NOT NULL,
    last_view       TIME        WITHOUT TIME ZONE NOT NULL,
    views_count     SMALLINT    NOT NULL,
    
    PRIMARY KEY(user_id, material_id, viewed_at),

    CONSTRAINT fk_user_id_users
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_material_id_materials
        FOREIGN KEY (material_id)
        REFERENCES materials (id)
        ON DELETE CASCADE,

    CONSTRAINT check_first_last_view
        CHECK (first_view <= last_view),

    CONSTRAINT check_view_count
        CHECK (0 < views_count)
);

-- Быстрый поиск всех материалов секции.
CREATE INDEX idx_materials_section ON materials(section_id);

-- Быстрый поиск всех материалов по названию ILIKE '%<pattern>%'.
CREATE INDEX idx_materials_title_tgrm ON materials USING gin(title gin_trgm_ops);

-- Уникальный username для пользователей, у которых он установлен.
CREATE UNIQUE INDEX uniq_username_not_null
ON users (username)
WHERE username IS NOT NULL;

-- Уникальное имя студента по (firstname, lastname, platoon, department).
CREATE UNIQUE INDEX uniq_student_credentials
ON users (firstname, lastname, platoon, department)
WHERE platoon IS NOT NULL;

INSERT INTO roles (name, description) VALUES
('student', 'Обучающийся'),
('teacher', 'Преподаватель'),
('admin', 'Администратор');



CREATE FUNCTION maintain_user_views_limit()
RETURNS TRIGGER AS $$
DECLARE
    user_records_count INTEGER;
BEGIN
    -- Подсчитываем текущее количество записей пользователя
    SELECT COUNT(*)
    INTO user_records_count
    FROM material_views
    WHERE user_id = NEW.user_id;

    -- Если уже 100 записей, удаляем самую старую
    IF user_records_count >= 100 THEN
        DELETE FROM material_views
        WHERE 
			user_id = NEW.user_id AND
		  	viewed_at = (
			  	SELECT MIN(viewed_at)
				FROM material_views
            	WHERE user_id = NEW.user_id
		  	);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_maintain_user_views_limit
BEFORE INSERT ON material_views
FOR EACH ROW
EXECUTE FUNCTION maintain_user_views_limit();
