package office;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ReservationsTest {
    @LocalServerPort int port;
    @Autowired JdbcTemplate db;
    @Autowired Bookings bookings;
    private final HttpClient client = HttpClient.newHttpClient();

    @BeforeEach void seed() {
        db.update("DELETE FROM receipt");
        db.update("UPDATE stock SET available=1");
    }
    @AfterEach void close() { client.close(); }

    HttpResponse<String> post(String key, int quantity) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/reservations"))
            .timeout(Duration.ofSeconds(10)).header("Order-Key", key).header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString("{\"quantity\":" + quantity + "}")).build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    void assertState(int stock, int receipts) {
        assertEquals(stock, db.queryForObject("SELECT available FROM stock WHERE sku='BOX'", Integer.class));
        assertEquals(receipts, db.queryForObject("SELECT COUNT(*) FROM receipt", Integer.class));
    }

    @Test void failedDebitRollsBackReceipt() {
        assertThrows(Bookings.SoldOut.class, () -> bookings.reserve("too-many", 2));
        assertState(1, 0);
    }

    @Test void retryAndChangedPayload() throws Exception {
        assertEquals(400, post("bad", 0).statusCode());
        var first = post("A", 1);
        assertEquals(201, first.statusCode());
        var retry = post("A", 1);
        assertEquals(200, retry.statusCode());
        assertEquals(first.body(), retry.body());
        assertTrue(post("A", 2).body().contains("key-reused"));
        assertEquals(409, post("B", 1).statusCode());
        assertState(0, 1);
    }

    List<Integer> race(String left, String right) throws Exception {
        var gate = new CyclicBarrier(2);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var results = new ArrayList<Future<Integer>>();
            for (String id : List.of(left, right)) results.add(pool.submit(() -> {
                gate.await(5, TimeUnit.SECONDS);
                return post(id, 1).statusCode();
            }));
            var statuses = new ArrayList<Integer>();
            for (var result : results) statuses.add(result.get(15, TimeUnit.SECONDS));
            Collections.sort(statuses);
            return statuses;
        }
    }

    @Test void competingOrders() throws Exception {
        assertEquals(List.of(201, 409), race("A", "B"));
        assertState(0, 1);
    }

    @Test void simultaneousRetries() throws Exception {
        assertEquals(List.of(200, 201), race("A", "A"));
        assertState(0, 1);
    }

    @Test void reproduceStaleReadWithoutUsingTiming() throws Exception {
        // Negative control: force both callers to compute from the same stale value.
        var gate = new CyclicBarrier(2);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var results = new ArrayList<Future<Integer>>();
            for (String id : List.of("A", "B")) results.add(pool.submit(() -> {
                int before = db.queryForObject("SELECT available FROM stock", Integer.class);
                gate.await(5, TimeUnit.SECONDS);
                db.update("UPDATE stock SET available=?", before - 1);
                return db.update("INSERT INTO receipt VALUES (?, 1)", id);
            }));
            for (var result : results) assertEquals(1, result.get(10, TimeUnit.SECONDS));
        }
        assertState(0, 2); // The broken implementation promised one box twice.
    }
}
