-- Active: 1759322651824@@127.0.0.1@5432@homework9
DROP TABLE users;
CREATE Table Users (
    user_id VARCHAR(10) PRIMARY KEY,
    first_name varchar(50),
    email varchar(50),
    last_name varchar(50),
    password VARCHAR(20),
    phone_number varchar(30),
    adress varchar(50)
);

-- INSERT INTO Users(user_id, first_name,email,last_name,password, phone_number,adress)
-- VALUES('user123','Ali','aliemail@.com','Sobirov','us123','998907897878','Osha manzil');
DROP TABLE posts;
CREATE TABLE posts (
    id VARCHAR(10) PRIMARY KEY,
    title VARCHAR(20),
    content TEXT,
    slug VARCHAR(50),
    user_id VARCHAR(10) REFERENCES users(user_id)
);
DROP TABLE COMMENTs;
CREATE TABLE comments (
    id VARCHAR(10) PRIMARY KEY,
    content TEXT,
    post_id VARCHAR(10) REFERENCES posts(id),
    user_id VARCHAR(10) REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
