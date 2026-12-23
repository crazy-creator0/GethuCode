package office;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Bookings {
    private final JdbcTemplate db;

    public Bookings(JdbcTemplate db) {
        this.db = db;
    }

    static class SoldOut extends RuntimeException {}

    @Transactional
    public void reserve(String id, int quantity) {
        if (quantity < 1) throw new IllegalArgumentException();
        // A duplicate must leave this transaction before its receipt is read.
        db.update("INSERT INTO receipt(request_id, quantity) VALUES (?, ?)", id, quantity);
        int rows = db.update(
            "UPDATE stock SET available = available - ? WHERE sku = 'BOX' AND available >= ?",
            quantity, quantity);
        if (rows != 1) throw new SoldOut();
    }

    public int original(String id) {
        return db.queryForObject("SELECT quantity FROM receipt WHERE request_id = ?", Integer.class, id);
    }
}
