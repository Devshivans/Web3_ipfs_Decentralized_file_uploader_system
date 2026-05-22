#!/bin/bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '953699';"
sudo -u postgres psql -c "CREATE DATABASE ipfs_storage;"
sudo -u postgres psql -d ipfs_storage -c "
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  reset_token VARCHAR(255),
  reset_token_expires TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS files (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cid VARCHAR(255) NOT NULL,
  filename VARCHAR(255) NOT NULL,
  size BIGINT,
  mime_type VARCHAR(100),
  upload_date TIMESTAMPTZ DEFAULT NOW()
);"
