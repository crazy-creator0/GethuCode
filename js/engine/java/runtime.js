/**
 * GC.java: small Java helpers compiled together with the learner's code (see instrument.js).
 * Reports travel through System.out between two control characters, so they stay in order
 * with what the program prints: \u0001{json}\u0002.
 */
export const GC_JAVA = String.raw`
import java.util.*;

public class GC {
  public interface F { Object[] gcf(); }
  static class Stop extends Error { Stop(String m) { super(m); } }

  static int line = 0;
  static final int MAX_STEPS = 700, MAX_DEPTH = 2500;
  static long ticks = 0, deadline = Long.MAX_VALUE;
  static int steps = 0;
  static final ArrayList<String[]> frames = new ArrayList<>();
  static int depth = 0;
  static Thread main;
  static String last = "";

  static void start(long ms) { deadline = System.currentTimeMillis() + ms; main = Thread.currentThread(); }
  static void send(String json) { System.out.print((char) 1); System.out.print(json); System.out.print((char) 2); }

  static void tick(int ln) {
    line = ln;
    if ((++ticks & 1023) == 0 && System.currentTimeMillis() > deadline) throw new Stop("loop");
  }
  static void in(String name) {
    if (Thread.currentThread() != main) return;
    if (++depth > MAX_DEPTH) { throw new StackOverflowError(); }
    if (steps < MAX_STEPS) frames.add(new String[] { name, "" });
  }
  static void out(int ln) {
    if (Thread.currentThread() != main) return;
    if (frames.size() >= depth && depth > 0) frames.remove(frames.size() - 1);
    depth--;
  }

  static void at(int ln, Object... vars) {
    if (Thread.currentThread() != main) return;
    line = ln;
    step(ln, "line", null, vars);
  }
  private static void step(int ln, String ev, String ret, Object[] vars) {
    if (steps >= MAX_STEPS || frames.isEmpty()) return;
    if (vars != null) {
      StringBuilder b = new StringBuilder();
      for (int i = 0; i < vars.length; i += 2) {
        if (i > 0) b.append(',');
        pair(b, (String) vars[i], vars[i + 1], 0);
      }
      frames.get(frames.size() - 1)[1] = b.toString();
    }
    StringBuilder s = new StringBuilder("{\"line\":").append(ln).append(",\"ev\":\"").append(ev).append("\",\"stack\":[");
    for (int i = Math.max(0, frames.size() - 12); i < frames.size(); i++) {
      if (s.charAt(s.length() - 1) == '}') s.append(',');
      s.append("{\"name\":"); quote(s, frames.get(i)[0]); s.append(",\"vars\":[").append(frames.get(i)[1]).append("]}");
    }
    s.append(']');
    if (ret != null) s.append(",\"ret\":").append(ret);
    String text = s.append('}').toString();
    // The first round of a loop repeats the step before it: skip the copy.
    if (text.equals(last)) return;
    last = text;
    steps++;
    if (steps == MAX_STEPS) send("{\"cut\":true}");
    else send(text);
  }
  private static <T> T back(int ln, T v, String type) {
    if (Thread.currentThread() == main) { StringBuilder b = new StringBuilder(); value(b, v, type, 0); line = ln; step(ln, "return", b.toString(), null); }
    return v;
  }
  static int ret(int ln, int v) { return back(ln, v, "int"); }
  static long ret(int ln, long v) { return back(ln, v, "long"); }
  static double ret(int ln, double v) { return back(ln, v, "double"); }
  static float ret(int ln, float v) { return back(ln, v, "float"); }
  static char ret(int ln, char v) { return back(ln, v, "char"); }
  static byte ret(int ln, byte v) { return back(ln, v, "byte"); }
  static short ret(int ln, short v) { return back(ln, v, "short"); }
  static boolean ret(int ln, boolean v) { return back(ln, v, "boolean"); }
  static <T> T ret(int ln, T v) { return back(ln, v, ""); }

  // ── Checks that turn WebAssembly traps into normal Java exceptions
  static <T> T nn(T o, String name, String member) {
    if (o == null) throw new NullPointerException("Cannot use \"" + member + "\" because \"" + name + "\" is null");
    return o;
  }
  private static int ix(int n, int i) {
    if (i < 0 || i >= n) throw new ArrayIndexOutOfBoundsException("Index " + i + " out of bounds for length " + n);
    return i;
  }
  private static void arr(Object a) { if (a == null) throw new NullPointerException("Cannot use an array that is null"); }
  static int ix(int[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(long[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(double[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(float[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(char[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(byte[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(short[] a, int i) { arr(a); return ix(a.length, i); }
  static int ix(boolean[] a, int i) { arr(a); return ix(a.length, i); }
  static <T> int ix(T[] a, int i) { arr(a); return ix(a.length, i); }
  static int li(Object o, int i) { if (o instanceof List<?> l && (i < 0 || i >= l.size())) throw new IndexOutOfBoundsException("Index " + i + " out of bounds for length " + l.size()); return i; }
  static char li(Object o, char v) { return v; }
  static byte li(Object o, byte v) { return v; }
  static short li(Object o, short v) { return v; }
  static <T> T li(Object o, T v) { return v; }
  static int parseInt(String s, int radix) { return Integer.parseInt(s, radix); }
  static int parseInt(String s) {
    try { return Integer.parseInt(s); } catch (NumberFormatException e) { throw new NumberFormatException(s == null ? "Cannot parse null string: null" : "For input string: \"" + s + "\""); }
  }
  static double parseDouble(String s) {
    if (s == null) throw new NullPointerException();
    try { return Double.parseDouble(s); } catch (NumberFormatException e) { throw new NumberFormatException(s.trim().isEmpty() ? "empty String" : "For input string: \"" + s + "\""); }
  }
  static <T> java.util.function.Predicate<T> first() { HashSet<Object> seen = new HashSet<>(); return seen::add; }
  static Object ck(Class<?> c, Object o) {
    if (o != null && !c.isInstance(o)) throw new ClassCastException("class " + o.getClass().getName() + " cannot be cast to class " + c.getName());
    return o;
  }
  static Object[] join(Object[] a, Object[] b) {
    if (a == null) return b;
    Object[] r = new Object[a.length + b.length];
    System.arraycopy(a, 0, r, 0, a.length);
    System.arraycopy(b, 0, r, a.length, b.length);
    return r;
  }

  // ── Values for the step view
  private static void quote(StringBuilder b, String s) {
    b.append('"');
    int n = Math.min(s.length(), 200);
    for (int i = 0; i < n; i++) {
      char c = s.charAt(i);
      if (c == '"' || c == '\\') b.append('\\').append(c);
      else if (c == '\n') b.append("\\n");
      else if (c < 32) b.append(' ');
      else b.append(c);
    }
    if (n < s.length()) b.append('…');
    b.append('"');
  }
  private static void pair(StringBuilder b, String typeAndName, Object v, int d) {
    int sp = typeAndName.lastIndexOf(' ');
    b.append('['); quote(b, typeAndName.substring(sp + 1)); b.append(',');
    value(b, v, sp > 0 ? typeAndName.substring(0, sp) : "", d);
    b.append(']');
  }
  private static void plain(StringBuilder b, String t, String n, String v) {
    b.append("{\"t\":\"").append(t).append("\",\"n\":"); quote(b, n); b.append(",\"v\":"); quote(b, v); b.append('}');
  }
  static void value(StringBuilder b, Object v, String type, int d) {
    String n = type.isEmpty() || type.equals("var") ? (v == null ? "" : v.getClass().getSimpleName()) : type;
    if (v == null) { plain(b, "NoneType", n, "null"); return; }
    if (v instanceof String s) { plain(b, "str", n, s); return; }
    if (v instanceof Character c) { plain(b, "char", n, "" + c); return; }
    if (v instanceof Boolean) { plain(b, "bool", n, "" + v); return; }
    if (v instanceof Integer || v instanceof Long || v instanceof Short || v instanceof Byte) { plain(b, "int", n, "" + v); return; }
    if (v instanceof Double || v instanceof Float) { plain(b, "float", n, "" + v); return; }
    Object[] a = array(v);
    if (d > 3) { plain(b, "other", n, "…"); return; }
    if (a != null || v instanceof List || v instanceof Set || v instanceof Deque) {
      Collection<?> c = a != null ? Arrays.asList(a) : (Collection<?>) v;
      b.append("{\"t\":\"").append(v instanceof Set ? "set" : "list").append("\",\"n\":"); quote(b, n); b.append(",\"items\":[");
      int k = 0;
      for (Object o : c) { if (k == 20) break; if (k++ > 0) b.append(','); value(b, o, "", d + 1); }
      b.append(']');
      if (c.size() > 20) b.append(",\"more\":").append(c.size() - 20);
      b.append('}');
      return;
    }
    if (v instanceof Map<?, ?> m) {
      b.append("{\"t\":\"dict\",\"n\":"); quote(b, n); b.append(",\"pairs\":[");
      int k = 0;
      for (Map.Entry<?, ?> e : m.entrySet()) {
        if (k == 20) break;
        if (k++ > 0) b.append(',');
        b.append('['); value(b, e.getKey(), "", d + 1); b.append(','); value(b, e.getValue(), "", d + 1); b.append(']');
      }
      b.append("]}");
      return;
    }
    if (v instanceof F f) {
      Object[] g = f.gcf();
      b.append("{\"t\":\"obj\",\"n\":"); quote(b, v.getClass().getSimpleName()); b.append(",\"obj\":[");
      for (int i = 0; i < g.length; i += 2) { if (i > 0) b.append(','); pair(b, (String) g[i], g[i + 1], d + 1); }
      b.append("]}");
      return;
    }
    String text;
    if (v instanceof Enum<?> || v instanceof Number || v instanceof CharSequence || v instanceof Optional || v instanceof Throwable || v.getClass().getName().startsWith("java.time")) text = v.toString();
    else text = n.isEmpty() ? "object" : n.replaceAll("<.*", "");
    plain(b, "other", n, text);
  }
  static Object[] array(Object v) {
    if (v instanceof Object[] o) return o;
    if (v instanceof int[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof double[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof char[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof long[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof boolean[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof byte[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof float[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    if (v instanceof short[] x) { Object[] r = new Object[x.length]; for (int i = 0; i < r.length; i++) r[i] = x[i]; return r; }
    return null;
  }

  /** A value as Java source would show it. The order of a HashMap or HashSet never matters, so those are sorted. */
  static String str(Object v) {
    if (v == null) return "null";
    if (v instanceof String s) return "\"" + s.replace("\n", "\\n") + "\"";
    if (v instanceof Character c) return "'" + c + "'";
    Object[] a = array(v);
    if (a != null) { ArrayList<String> j = new ArrayList<>(); for (Object o : a) j.add(str(o)); return "{" + String.join(", ", j) + "}"; }
    if (v instanceof Map<?, ?> m) {
      ArrayList<String> l = new ArrayList<>();
      for (Map.Entry<?, ?> e : m.entrySet()) l.add(str(e.getKey()) + "=" + str(e.getValue()));
      if (!(m instanceof LinkedHashMap || m instanceof TreeMap)) Collections.sort(l);
      return "{" + String.join(", ", l) + "}";
    }
    if (v instanceof Collection<?> c) {
      ArrayList<String> l = new ArrayList<>();
      for (Object o : c) l.add(str(o));
      if (v instanceof Set && !(v instanceof LinkedHashSet || v instanceof TreeSet)) Collections.sort(l);
      return "[" + String.join(", ", l) + "]";
    }
    return v.toString();
  }
  static String json(String s) { StringBuilder b = new StringBuilder("\""); for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (c == '"' || c == '\\') b.append('\\').append(c); else if (c == '\n') b.append("\\n"); else if (c < 32) b.append(' '); else b.append(c); } return b.append('"').toString(); }

  static void failed(Throwable t) {
    if (t instanceof Stop) { send("{\"error\":{\"type\":\"Timeout\",\"msg\":\"The program ran too long. Check that this loop can end.\",\"line\":" + line + "}}"); return; }
    String m = t.getMessage();
    Throwable c = t.getCause();
    send("{\"error\":{\"type\":" + json(t.getClass().getSimpleName()) + ",\"msg\":" + json((m == null ? "" : m) + (c != null && c != t ? " (caused by " + c + ")" : "")) + ",\"line\":" + line + "}}");
  }
}
`;
