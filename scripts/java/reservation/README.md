# Last-box reservation workshop

Use a local JDK 21 and Maven 3.9+. Extract the archive and open a terminal next to pom.xml.

1. Run `mvn test` for five integration tests. The first run downloads dependencies. The deliberately broken implementation lives only in the negative control in ReservationsTest.
2. Run `mvn spring-boot:run` to start the service at http://127.0.0.1:8081. It starts with one BOX.
3. In a second terminal run `java -ea DeskClientLab.java` against a freshly started instance. Expect 201, 200, 409, 409 and 400. Repeating the run needs a restart to restore the initial data.
4. Stop the local process with Ctrl+C. The database lives in memory and is discarded on shutdown.

Chapter 10B explains the race. Chapter 12B follows the transaction. For Chapter 23 keep the tests as a contract and rebuild a separate implementation. This is a loopback-only, single-user teaching project without authentication, persistent storage or an external payment or delivery system.
