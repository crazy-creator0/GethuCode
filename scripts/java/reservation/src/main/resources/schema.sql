CREATE TABLE stock (
    sku VARCHAR(20) PRIMARY KEY,
    available INTEGER NOT NULL CHECK (available >= 0)
);
CREATE TABLE receipt (
    request_id VARCHAR(64) PRIMARY KEY,
    quantity INTEGER NOT NULL CHECK (quantity > 0)
);
INSERT INTO stock VALUES ('BOX', 1);
