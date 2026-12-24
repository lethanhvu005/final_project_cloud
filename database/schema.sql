BEGIN;
CREATE TABLE IF NOT EXISTS books (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title VARCHAR(200) NOT NULL CHECK (btrim(title) <> ''),
  author VARCHAR(150) NOT NULL CHECK (btrim(author) <> ''),
  category VARCHAR(100),
  isbn VARCHAR(20) UNIQUE,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  available_quantity INTEGER NOT NULL DEFAULT 0 CHECK (available_quantity >= 0 AND available_quantity <= quantity),
  cover_url VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE books ADD COLUMN IF NOT EXISTS cover_url VARCHAR(500);
CREATE TABLE IF NOT EXISTS readers (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL CHECK (btrim(full_name) <> ''),
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS readers_email_lower_idx ON readers (lower(email));
CREATE TABLE IF NOT EXISTS borrow_records (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
  reader_id INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,
  borrow_date DATE NOT NULL,
  due_date DATE NOT NULL CHECK (due_date >= borrow_date),
  return_date DATE CHECK (return_date >= borrow_date),
  status VARCHAR(20) NOT NULL DEFAULT 'BORROWED' CHECK (status IN ('BORROWED', 'RETURNED')),
  CHECK ((status = 'BORROWED' AND return_date IS NULL) OR (status = 'RETURNED' AND return_date IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS borrow_book_idx ON borrow_records(book_id);
CREATE INDEX IF NOT EXISTS borrow_reader_idx ON borrow_records(reader_id);
CREATE INDEX IF NOT EXISTS borrow_due_idx ON borrow_records(due_date) WHERE status = 'BORROWED';
ALTER TABLE books ADD COLUMN IF NOT EXISTS description TEXT;
COMMIT;
