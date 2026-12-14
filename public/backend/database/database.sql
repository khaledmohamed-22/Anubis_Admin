CREATE DATABASE IF NOT EXISTS anubis_gym;
USE anubis_gym;

-- Roles
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
) ENGINE=InnoDB;

INSERT INTO roles (name) VALUES ('ADMIN'), ('COACH'), ('MEMBER');

-- Users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone VARCHAR(20),
    gender VARCHAR(10),
    birth_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active TINYINT(1) DEFAULT 1,
    FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- Plans
CREATE TABLE plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50),
    duration_months INT,
    price DECIMAL(10,2),
    description TEXT
) ENGINE=InnoDB;

-- Subscriptions
CREATE TABLE subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    plan_id INT,
    start_date DATE,
    end_date DATE,
    status ENUM('ACTIVE','EXPIRED','CANCELLED'),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (plan_id) REFERENCES plans(id)
) ENGINE=InnoDB;

-- Coach-Member Mapping
CREATE TABLE coach_members (
    coach_id INT,
    member_id INT,
    PRIMARY KEY (coach_id, member_id),
    FOREIGN KEY (coach_id) REFERENCES users(id),
    FOREIGN KEY (member_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Workout Plans
CREATE TABLE workout_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coach_id INT,
    title VARCHAR(100),
    goal VARCHAR(100),
    level VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coach_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Exercises
CREATE TABLE exercises (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    muscle_group VARCHAR(50),
    description TEXT
) ENGINE=InnoDB;

-- Workout Exercises
CREATE TABLE workout_exercises (
    workout_id INT,
    exercise_id INT,
    sets INT,
    reps INT,
    rest_seconds INT,
    PRIMARY KEY (workout_id, exercise_id),
    FOREIGN KEY (workout_id) REFERENCES workout_plans(id),
    FOREIGN KEY (exercise_id) REFERENCES exercises(id)
) ENGINE=InnoDB;

-- Member Workouts
CREATE TABLE member_workouts (
    member_id INT,
    workout_id INT,
    assigned_date DATE,
    PRIMARY KEY (member_id, workout_id),
    FOREIGN KEY (member_id) REFERENCES users(id),
    FOREIGN KEY (workout_id) REFERENCES workout_plans(id)
) ENGINE=InnoDB;

-- Progress Logs
CREATE TABLE progress_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    weight DECIMAL(5,2),
    body_fat DECIMAL(5,2),
    muscle_mass DECIMAL(5,2),
    log_date DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Posts
CREATE TABLE posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT,
    title VARCHAR(150),
    content TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Events
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100),
    description TEXT,
    event_date DATE,
    image_url TEXT
) ENGINE=InnoDB;

-- Notifications
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message TEXT,
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
