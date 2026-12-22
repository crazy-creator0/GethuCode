import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.util.*;
import static java.nio.charset.StandardCharsets.UTF_8;

class Shop {
    int stock = 5;
    Map<String, Integer> orders = new HashMap<>();

    int quantity(String text) {
        return 0; // TODO 1
    }

    int reserve(int n) {
        return 501; // TODO 2
    }

    synchronized int checkout(String key, String text) {
        return 501; // TODO 3
    }

    HttpServer start(int port) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.createContext("/orders", exchange -> {
            try (exchange) {
                String key = exchange.getRequestHeaders().getFirst("Order-Key");
                String text = new String(exchange.getRequestBody().readNBytes(32), UTF_8);
                int status = exchange.getRequestMethod().equals("POST")
                    ? checkout(key, text) : 405;
                byte[] body = ("stock=" + stock).getBytes(UTF_8);
                exchange.sendResponseHeaders(status, body.length);
                exchange.getResponseBody().write(body);
            }
        });
        server.start();
        return server;
    }

    static void check(Object actual, Object expected, String label) {
        if (!Objects.equals(actual, expected))
            throw new AssertionError(label + " expected " + expected + ", got " + actual);
    }

    void test(int step) throws Exception {
        check(quantity("2"), 2, "two units");
        for (String bad : List.of("", "0", "-1", "10", "2x", " 3", "02"))
            check(quantity(bad), 0, "invalid quantity [" + bad + "]");
        check(quantity("9"), 9, "upper limit");
        if (step >= 2) {
            Shop other = new Shop();
            check(other.reserve(0), 400, "invalid");
            check(other.reserve(2), 201, "first sale");
            check(other.reserve(4), 409, "too many");
            check(other.stock, 3, "unchanged on failure");
            check(other.reserve(3), 201, "exact fit");
            check(other.stock, 0, "sold out");
        }
        if (step == 3) {
            HttpServer server = start(0);
            try (HttpClient client = HttpClient.newHttpClient()) {
                URI uri = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/orders");
                for (String row : List.of("a x 400 5", "a 2 201 3", "a 2 200 3", "a 1 409 3",
                                          "b 4 409 3", "b 3 201 0", "a 2 200 0", "c 1 409 0")) {
                    String[] fields = row.split(" ");
                    var request = HttpRequest.newBuilder(uri).header("Order-Key", fields[0])
                        .POST(HttpRequest.BodyPublishers.ofString(fields[1])).build();
                    var reply = client.send(request, HttpResponse.BodyHandlers.ofString());
                    check(reply.statusCode(), Integer.valueOf(fields[2]), row);
                    check(reply.body(), "stock=" + fields[3], row);
                }
                check(checkout(null, "1"), 400, "missing key");
                check(checkout(" ", "1"), 400, "blank key");
            } finally {
                server.stop(0);
            }
        }
        System.out.println("PASS step " + step);
    }

    public static void main(String[] args) throws Exception {
        Shop shop = new Shop();
        if (args.length == 1 && args[0].equals("serve")) {
            shop.start(8080);
            System.out.println("POST http://127.0.0.1:8080/orders");
        } else if (args.length == 1 && args[0].matches("[123]")) {
            shop.test(Integer.parseInt(args[0]));
        } else {
            System.out.println("Usage: java Shop.java 1|2|3|serve");
        }
    }
}
