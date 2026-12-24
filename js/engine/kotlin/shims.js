/**
 * What Kotlin on a computer has and the Kotlin for WebAssembly doesn't: `format`, the keyboard, files, and a few classes of Java.
 * Each part is Kotlin source, added below the learner's code only when it is used. `zz` is the object of core.js.
 */
const js = (name, params, code, result) => `@JsFun("${code}") private external fun ${name}(${params})${result ? ': ' + result : ''}\n`;

export const BASE = js('zzAsk', '', '() => zz.ask()', 'String') + js('zzAnswer', 'text: String', 't => zz.answer(t)') + js('zzWarn', 'text: String', 't => zz.err(t)')
  + js('zzSkip', 'ms: Double', 'ms => zz.skip(ms)') + js('zzLine', '', '() => zz.line()', 'String?') + js('zzFixed', 'v: Double, d: Int', '(v, d) => zz.fixed(v, d)', 'String')
  + js('zzNow', '', '() => zz.now()', 'Double') + js('zzDie', 'code: Int', 'c => zz.exit(c)') + js('zzLoad', 'n: String', 'n => zz.load(n)', 'String?') + js('zzSave', 'n: String, t: String', '(n, t) => zz.save(n, t)')
  + js('zzRemove', 'n: String', 'n => zz.remove(n)', 'Boolean') + js('zzList', 'n: String', 'n => zz.list(n)', 'String?') + String.raw`
private fun zzUncaught(e: Throwable) { zzWarn("Exception in thread \"main\" " + zzStack(e)) }
private fun zzStack(e: Throwable): String { if (e.message == "Maximum call stack size exceeded" || e.message == "too much recursion") return "StackOverflowError"; var s = (e::class.simpleName ?: "Exception") + (if (e.message != null) ": " + e.message else ""); val c = e.cause; if (c != null && c !== e) s += "\nCaused by: " + zzStack(c); return s }
fun readln(): String = zzLine() ?: throw IllegalStateException("EOF has already been reached")
fun readlnOrNull(): String? = zzLine()
fun readLine(): String? = zzLine()
`;

/** A value as the checks show it: like Kotlin's toString, but texts have quotes and arrays show what is in them. */
export const SHOW = String.raw`
fun zzShow(x: Any?): String = when (x) {
    null -> "null"
    is String -> "\"" + x.replace("\\", "\\\\").replace("\n", "\\n").replace("\"", "\\\"") + "\""
    is Char -> "'" + x + "'"
    is Unit -> "Unit"
    is Map<*, *> -> x.entries.joinToString(", ", "{", "}") { zzShow(it.key) + "=" + zzShow(it.value) }
    is Map.Entry<*, *> -> zzShow(x.key) + "=" + zzShow(x.value)
    is Pair<*, *> -> "(" + zzShow(x.first) + ", " + zzShow(x.second) + ")"
    is Triple<*, *, *> -> "(" + zzShow(x.first) + ", " + zzShow(x.second) + ", " + zzShow(x.third) + ")"
    is Collection<*> -> x.joinToString(", ", "[", "]") { zzShow(it) }
    is Sequence<*> -> zzShow(x.toList())
    is Array<*> -> zzShow(x.toList())
    is IntArray -> zzShow(x.toList()); is LongArray -> zzShow(x.toList()); is DoubleArray -> zzShow(x.toList()); is CharArray -> zzShow(x.toList()); is BooleanArray -> zzShow(x.toList()); is ByteArray -> zzShow(x.toList())
    is Throwable -> (x::class.simpleName ?: "Exception") + "(" + x.message + ")"
    else -> x.toString()
}
`;

const FORMAT = String.raw`
private fun zzGroup(s: String): String { val i = s.indexOfFirst { it.isDigit() }.coerceAtLeast(0); val end = s.indexOf('.').let { if (it < 0) s.length else it }; val b = StringBuilder(); for (k in i until end) { if (k > i && (end - k) % 3 == 0) b.append(','); b.append(s[k]) }; return s.substring(0, i) + b + s.substring(end) }
fun String.format(vararg args: Any?): String {
    var next = 0
    return Regex("%(?:(\\d+)\\$)?([-+0, #]*)(\\d+)?(?:\\.(\\d+))?([a-zA-Z%])").replace(this) { m ->
        val (at, flags, widthText, digitsText, kind) = m.destructured
        if (kind == "n") return@replace "\n"; if (kind == "%") return@replace "%"
        val i = if (at != "") at.toInt() - 1 else next++
        if (i >= args.size) throw IllegalArgumentException("Format specifier '" + m.value + "'")
        val x = args[i]; val digits = digitsText.toIntOrNull()
        fun wrong(): Nothing = throw IllegalArgumentException(kind + " != " + (x?.let { "java.lang." + when (it) { is Int -> "Integer"; is Char -> "Character"; else -> it::class.simpleName } }))
        var s = when (kind) {
            "d" -> when (x) { null -> "null"; is Int, is Long, is Short, is Byte -> x.toString(); else -> wrong() }
            "x", "X" -> when (x) { is Int -> x.toUInt().toString(16); is Long -> x.toULong().toString(16); is Byte -> x.toUByte().toString(16); else -> wrong() }
            "f" -> when (x) { null -> "null"; is Double -> zzFixed(x, digits ?: 6); is Float -> zzFixed(x.toDouble(), digits ?: 6); else -> wrong() }
            "c" -> if (x is Char) x.toString() else wrong()
            "b" -> if (x is Boolean) x.toString() else (x != null).toString()
            "s", "S" -> x.toString().let { if (digits != null) it.take(digits) else it }
            else -> throw IllegalArgumentException("Conversion = '" + kind + "'")
        }
        if (kind == "X" || kind == "S") s = s.uppercase()
        if (',' in flags) s = zzGroup(s)
        if (kind in "df" && x != null) { if ('+' in flags && !s.startsWith("-")) s = "+" + s else if (' ' in flags && !s.startsWith("-")) s = " " + s }
        val width = widthText.toIntOrNull() ?: 0
        if ('-' in flags) s.padEnd(width) else if ('0' in flags && s.length < width) { val sign = if (s[0] in "+-") s.take(1) else ""; sign + s.drop(sign.length).padStart(width - sign.length, '0') } else s.padStart(width)
    }
}
fun String.Companion.format(format: String, vararg args: Any?): String = format.format(*args)
`;

const SYSTEM = String.raw`
class ZzPrinter { fun println(x: Any? = "") = zzWarn(x.toString()); fun print(x: Any?) = zzWarn(x.toString()) }
class ZzOut { fun println(x: Any?) = kotlin.io.println(x); fun println() = kotlin.io.println(); fun print(x: Any?) = kotlin.io.print(x) }
object System { val err = ZzPrinter(); val out = ZzOut(); fun currentTimeMillis(): Long = zzNow().toLong(); fun nanoTime(): Long = (zzNow() * 1e6).toLong(); fun getenv(name: String): String? = null; fun lineSeparator() = "\n" }
`;

const FILES = String.raw`
open class IOException(message: String? = null, cause: Throwable? = null) : Exception(message, cause)
class FileNotFoundException(message: String? = null) : IOException(message)
class File(val path: String) {
    constructor(parent: File, child: String) : this(parent.path + "/" + child); constructor(parent: String, child: String) : this(parent + "/" + child)
    val name get() = path.substringAfterLast('/'); val nameWithoutExtension get() = name.substringBeforeLast("."); val extension get() = name.substringAfterLast('.', "")
    val parentFile: File? get() = if ('/' in path) File(path.substringBeforeLast('/')) else null; val isFile get() = zzLoad(path) != null; val isDirectory get() = zzList(path) != null
    fun exists() = isFile || isDirectory; fun length(): Long = (zzLoad(path) ?: "").encodeToByteArray().size.toLong(); fun mkdirs() = true; fun mkdir() = true; fun delete() = zzRemove(path)
    fun readText(): String = zzLoad(path) ?: throw FileNotFoundException(path + " (No such file or directory)")
    fun readLines(): List<String> { val t = readText(); if (t == "") return emptyList(); return t.removeSuffix("\n").split("\n").map { it.removeSuffix("\r") } }
    fun forEachLine(action: (String) -> Unit) = readLines().forEach(action); fun <T> useLines(block: (Sequence<String>) -> T): T = block(readLines().asSequence())
    fun writeText(text: String) = zzSave(path, text); fun appendText(text: String) = zzSave(path, (zzLoad(path) ?: "") + text)
    fun renameTo(dest: File): Boolean { val t = zzLoad(path) ?: return false; zzSave(dest.path, t); zzRemove(path); return true }
    fun copyTo(target: File, overwrite: Boolean = false): File { if (target.exists() && !overwrite) throw IOException(target.path + ": The destination file already exists."); target.writeText(readText()); return target }
    fun listFiles(): Array<File>? = zzList(path)?.let { l -> if (l == "") emptyArray() else l.split("\n").map { File(this, it) }.toTypedArray() }
    fun resolve(relative: String) = File(this, relative); override fun toString() = path; override fun equals(other: Any?) = other is File && other.path == path; override fun hashCode() = path.hashCode()
}
fun <T, R> T.use(block: (T) -> R): R where T : AutoCloseable = block(this).also { close() }
`;

const QUEUE = String.raw`
class PriorityQueue<E>(initialCapacity: Int, val zzOrder: Comparator<in E>) : AbstractMutableCollection<E>() {
    @Suppress("UNCHECKED_CAST") constructor() : this(11, Comparator { a, b -> (a as Comparable<Any?>).compareTo(b) }); constructor(order: Comparator<in E>) : this(11, order)
    @Suppress("UNCHECKED_CAST") constructor(all: Collection<E>) : this() { addAll(all) }
    private val a = ArrayList<E>(); override val size get() = a.size
    override fun add(element: E): Boolean { a.add(element); var i = a.size - 1; while (i > 0) { val p = (i - 1) / 2; if (zzOrder.compare(a[i], a[p]) >= 0) break; val t = a[i]; a[i] = a[p]; a[p] = t; i = p }; return true }
    fun offer(e: E) = add(e); fun peek(): E? = a.firstOrNull(); fun element(): E = a.firstOrNull() ?: throw NoSuchElementException(); fun remove(): E = poll() ?: throw NoSuchElementException()
    fun poll(): E? {
        if (a.isEmpty()) return null
        val top = a[0]; val last = a.removeAt(a.size - 1); if (a.isEmpty()) return top
        a[0] = last; var i = 0
        while (true) { var m = i; for (c in intArrayOf(2 * i + 1, 2 * i + 2)) if (c < a.size && zzOrder.compare(a[c], a[m]) < 0) m = c; if (m == i) return top; val t = a[i]; a[i] = a[m]; a[m] = t; i = m }
    }
    override fun iterator(): MutableIterator<E> = a.iterator(); override fun clear() = a.clear()
}
`;

export const TESTING = String.raw`
@Target(AnnotationTarget.FUNCTION) annotation class Test
@Target(AnnotationTarget.FUNCTION) annotation class BeforeTest
@Target(AnnotationTarget.FUNCTION) annotation class AfterTest
@Target(AnnotationTarget.FUNCTION, AnnotationTarget.CLASS) annotation class Ignore
private fun zzSay(m: String?) = if (m == null) "" else m + ". "
fun <T> assertEquals(expected: T, actual: T, message: String? = null) { if (expected != actual) throw AssertionError(zzSay(message) + "Expected <" + expected + ">, actual <" + actual + ">.") }
fun assertEquals(expected: Double, actual: Double, absoluteTolerance: Double, message: String? = null) { if (!(kotlin.math.abs(expected - actual) <= absoluteTolerance)) throw AssertionError(zzSay(message) + "Expected <" + expected + "> with absolute tolerance <" + absoluteTolerance + ">, actual <" + actual + ">.") }
fun <T> assertNotEquals(illegal: T, actual: T, message: String? = null) { if (illegal == actual) throw AssertionError(zzSay(message) + "Illegal value: <" + actual + ">.") }
fun assertTrue(actual: Boolean, message: String? = null) { if (!actual) throw AssertionError(message ?: "Expected value to be true.") }
fun assertTrue(message: String? = null, block: () -> Boolean) = assertTrue(block(), message)
fun assertFalse(actual: Boolean, message: String? = null) { if (actual) throw AssertionError(message ?: "Expected value to be false.") }
fun assertFalse(message: String? = null, block: () -> Boolean) = assertFalse(block(), message)
fun <T : Any> assertNotNull(actual: T?, message: String? = null): T = actual ?: throw AssertionError(zzSay(message) + "Expected value to be not null.")
fun assertNull(actual: Any?, message: String? = null) { if (actual != null) throw AssertionError(zzSay(message) + "Expected value to be null, but was: <" + actual + ">.") }
fun <T> assertContains(iterable: Iterable<T>, element: T, message: String? = null) { if (element !in iterable) throw AssertionError(zzSay(message) + "Expected the collection to contain the element.\nCollection <" + iterable + ">, element <" + element + ">.") }
fun assertContains(charSequence: CharSequence, other: CharSequence, ignoreCase: Boolean = false, message: String? = null) { if (!charSequence.contains(other, ignoreCase)) throw AssertionError(zzSay(message) + "Expected the char sequence to contain the substring.\nCharSequence <" + charSequence + ">, substring <" + other + ">, ignoreCase <" + ignoreCase + ">.") }
inline fun <reified T : Throwable> assertFailsWith(message: String? = null, block: () -> Unit): T { try { block() } catch (e: Throwable) { if (e is T) return e; throw AssertionError((if (message == null) "" else message + ". ") + "Expected an exception of class " + T::class.simpleName + " to be thrown, but was " + e) }; throw AssertionError((if (message == null) "" else message + ". ") + "Expected an exception of class " + T::class.simpleName + " to be thrown, but was completed successfully.") }
inline fun assertFails(block: () -> Unit): Throwable { try { block() } catch (e: Throwable) { return e }; throw AssertionError("Expected an exception to be thrown, but was completed successfully.") }
inline fun <reified T> assertIs(value: Any?, message: String? = null): T { if (value !is T) throw AssertionError("Expected value to be of type <" + T::class.simpleName + ">, actual <" + (value?.let { it::class.simpleName }) + ">."); return value }
fun fail(message: String? = null): Nothing = throw AssertionError(message)
`;

/** [when it is used, Kotlin source]. The first pattern looks at the code without texts and comments. */
export const PARTS = [
  [/\.\s*format\s*\(/, FORMAT],
  [/\bSystem\s*\./, SYSTEM],
  [/^import java\.io\./m, FILES],
  [/^import java\.util\.PriorityQueue/m, QUEUE],
  [/^import kotlin\.test\./m, TESTING],
  [/^import kotlin\.system\./m, 'fun exitProcess(status: Int): Nothing { zzDie(status); throw IllegalStateException() }\ninline fun measureTimeMillis(block: () -> Unit): Long { val from = kotlin.time.TimeSource.Monotonic.markNow(); block(); return from.elapsedNow().inWholeMilliseconds }\n']
];

/** The same functions for the check with the installed Kotlin, where everything above exists. */
export const NATIVE = String.raw`
private fun zzAsk(): String = java.lang.System.getProperty("zz.ask") ?: ""
private fun zzAnswer(text: String) { kotlin.io.print("\u0001" + text + "\u0003") }
private fun zzStack(e: Throwable): String { var s = (e::class.simpleName ?: "Exception") + (if (e.message != null) ": " + e.message else ""); val c = e.cause; if (c != null && c !== e) s += "\nCaused by: " + zzStack(c); return s }
private fun zzDie(code: Int) { java.lang.System.out.flush(); kotlin.system.exitProcess(code) }
annotation class Test
annotation class BeforeTest
annotation class AfterTest
private fun zzWarn(text: String) { java.lang.System.err.println(text) }
`;
