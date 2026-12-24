import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import org.jetbrains.kotlin.cli.jvm.K2JVMCompiler;

/** Keeps the installed Kotlin compiler in memory for scripts/kotlin_engine.mjs: starting it for each of 400 programs would take an hour. */
class KotlinServer {
    /** Each line of the input is a folder with a main.kt. The answer is the exit code, and messages.txt in the folder has what the compiler says. */
    public static void main(String[] args) throws Exception {
        PrintStream answers = System.out;
        BufferedReader folders = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        for (String folder; (folder = folders.readLine()) != null; ) {
            ByteArrayOutputStream messages = new ByteArrayOutputStream();
            int code;
            try {
                code = new K2JVMCompiler().exec(new PrintStream(messages, true, StandardCharsets.UTF_8), folder + "/main.kt", "-d", folder + "/out", "-cp", args[0], "-no-stdlib", "-no-reflect", "-nowarn").getCode();
            } catch (Throwable e) {
                code = 99;
                e.printStackTrace(new PrintStream(messages, true, StandardCharsets.UTF_8));
            }
            Files.write(Path.of(folder, "messages.txt"), messages.toByteArray());
            answers.println(code);
            answers.flush();
        }
    }
}
