package office;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class Reservations {
    private final Bookings bookings;

    public Reservations(Bookings bookings) {
        this.bookings = bookings;
    }

    public record Request(int quantity) {}
    public record Result(String id, String status) {}

    @PostMapping("/reservations")
    public ResponseEntity<Result> book(@RequestHeader("Order-Key") String id, @RequestBody Request request) {
        if (!id.matches("[A-Za-z0-9_-]{1,64}") || request.quantity() < 1)
            return ResponseEntity.badRequest().body(new Result(id, "invalid"));
        try {
            bookings.reserve(id, request.quantity());
            return ResponseEntity.status(201).body(new Result(id, "reserved"));
        } catch (DuplicateKeyException duplicate) {
            if (bookings.original(id) == request.quantity())
                return ResponseEntity.ok(new Result(id, "reserved"));
            return ResponseEntity.status(409).body(new Result(id, "key-reused"));
        } catch (Bookings.SoldOut soldOut) {
            return ResponseEntity.status(409).body(new Result(id, "sold-out"));
        }
    }
}
