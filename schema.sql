-- Create users table
CREATE TABLE IF NOT EXISTS users (
    user_id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
    blog_id SERIAL PRIMARY KEY,
    creator_name VARCHAR(255) NOT NULL,
    creator_user_id VARCHAR(255) REFERENCES users(user_id),
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample users
INSERT INTO users (user_id, name, password) VALUES
('alice123', 'Alice', 'alicepass'),
('bob456', 'Bob', 'bobpass'),
('charlie789', 'Charlie', 'charliepass');

-- Insert sample blogs
INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES
('Alice', 'alice123', 'First Post', 'Hello World!'),
('Bob', 'bob456', 'Travel Blog', 'My trip to Japan...'),
('Charlie', 'charlie789', 'Code Tips', 'Always comment your code.'),
('Alice', 'alice123', 'Food Review', 'Pizza in Rome is amazing.'),
('Bob', 'bob456', 'Photography Tips', 'Lighting is key.');
