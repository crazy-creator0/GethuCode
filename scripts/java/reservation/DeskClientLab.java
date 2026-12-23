// DeskClientLab.java
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
class DeskClientLab {
    public static void main(String[] args) throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            String[] keys = {"A", "A", "A", "B", "B"};
            int[] units = {1, 1, 2, 1, 0};
            int[] expected = {201, 200, 409, 409, 400};
            for (int i = 0; i < keys.length; i++) {
                var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:8081/reservations"))
                    .timeout(Duration.ofSeconds(5))
                    .header("Content-Type", "application/json")
                    .header("Order-Key", keys[i])
                    .POST(HttpRequest.BodyPublishers.ofString("{\"quantity\":" + units[i] + "}")).build();
                var reply = client.send(request, HttpResponse.BodyHandlers.ofString());
                System.out.println(reply.statusCode() + " " + reply.body());
                assert reply.statusCode() == expected[i];
            }
        }
    }
}
