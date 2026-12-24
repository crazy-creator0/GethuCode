/**
 * The part of kotlinx.coroutines that the lessons use, for the page. The real library can't be added to the compiler of the browser.
 * It is written after the documented behaviour: structured concurrency, cancellation, supervisors, flows, channels.
 * Everything runs in one thread, and `delay` doesn't really wait: the clock of the program jumps to the next event. So an example that
 * waits a minute is done at once, and the order is the same as on a computer. scripts/check_kotlin.mjs compares it with the real library.
 */
export const COROUTINES = String.raw`
class ZzTask(val at: Long, val order: Long, val run: () -> Unit)
object ZzLoop {
    val soon = ArrayDeque<ZzTask>(); val later = ArrayList<ZzTask>(); var now = 0L; var count = 0L; var busy = 0
    fun post(wait: Long, run: () -> Unit): ZzTask {
        val t = ZzTask(now + wait, count++, run)
        if (wait <= 0) soon.addLast(t) else { var i = later.size; while (i > 0 && later[i - 1].at > t.at) i--; later.add(i, t) }
        return t
    }
    fun drop(t: ZzTask) { if (!later.remove(t)) soon.remove(t) }
    fun step(): Boolean {
        // Coroutines that always yield would keep the time still, so it goes on by itself after many steps.
        if (soon.isEmpty() || ++busy > 2000) { busy = 0; val t = later.removeFirstOrNull(); if (t != null) { if (t.at > now) { zzSkip((t.at - now).toDouble()); now = t.at }; t.run(); while (later.isNotEmpty() && later[0].at <= now) later.removeAt(0).run(); return true } }
        (soon.removeFirstOrNull() ?: return false).run(); return true
    }
}
typealias CancellationException = kotlin.coroutines.cancellation.CancellationException
class TimeoutCancellationException(message: String, internal val zzOwner: Any?) : CancellationException(message)
class ZzJobCancelled(message: String, cause: Throwable?) : CancellationException(message, cause)

interface Job : kotlin.coroutines.CoroutineContext.Element {
    companion object Key : kotlin.coroutines.CoroutineContext.Key<Job>
    override val key: kotlin.coroutines.CoroutineContext.Key<*> get() = Key
    val isActive: Boolean; val isCompleted: Boolean; val isCancelled: Boolean; val children: Sequence<Job>
    fun start(): Boolean
    fun cancel(cause: CancellationException? = null)
    suspend fun join()
    fun invokeOnCompletion(handler: (Throwable?) -> Unit)
}
interface CompletableJob : Job { fun complete(): Boolean; fun completeExceptionally(exception: Throwable): Boolean }
interface Deferred<out T> : Job { suspend fun await(): T; fun getCompleted(): T }
interface CompletableDeferred<T> : Deferred<T> { fun complete(value: T): Boolean; fun completeExceptionally(exception: Throwable): Boolean }
fun Job.cancel(message: String, cause: Throwable? = null) = cancel(CancellationException(message, cause))
suspend fun Job.cancelAndJoin() { cancel(); join() }
fun Job.cancelChildren() = children.toList().forEach { it.cancel() }
fun kotlin.coroutines.CoroutineContext.cancelChildren() { this[Job]?.cancelChildren() }
fun Job.ensureActive() { if (!isActive) throw (this as ZzJob<*>).stop() }

open class ZzJob<T>(val parent: ZzJob<*>?, val supervisor: Boolean = false, val scoped: Boolean = false, val name: String = "StandaloneCoroutine") : CompletableDeferred<T>, CompletableJob {
    val kids = LinkedHashSet<ZzJob<*>>(); val waits = LinkedHashSet<ZzWait<*>>(); val after = ArrayList<(Throwable?) -> Unit>()
    var cause: Throwable? = null; var bodyDone = false; var done = false; var value: Any? = null; var lazy: (() -> Unit)? = null; var context: kotlin.coroutines.CoroutineContext? = null
    init { parent?.kids?.add(this); parent?.cause?.let { cause = ZzJobCancelled("Parent job is Cancelling", it) } }
    override val isActive get() = !done && cause == null && lazy == null
    override val isCompleted get() = done
    override val isCancelled get() = cause != null
    override val children: Sequence<Job> get() = kids.toList().asSequence()
    override fun start(): Boolean { val go = lazy ?: return false; lazy = null; go(); return true }
    fun stop(): CancellationException = (cause as? CancellationException) ?: ZzJobCancelled(if (parent == null && !scoped) "Job was cancelled" else name + " is cancelling", cause)
    override fun cancel(cause: CancellationException?) { fail(cause ?: ZzJobCancelled(name + " was cancelled", null)) }
    fun fail(why: Throwable) {
        if (done || cause != null) return
        cause = why
        for (k in kids.toList()) k.fail(if (why is CancellationException) why else ZzJobCancelled("Parent job is Cancelling", why))
        for (w in waits.toList()) w.cancel(stop())
        if (why !is CancellationException && !scoped) handled = parent?.childFailed(why) ?: false
        if (lazy != null) { lazy = null; bodyDone = true; tryFinish() }
    }
    var handled = false
    open fun childFailed(why: Throwable): Boolean { if (supervisor) return false; fail(why); return true }
    fun body(result: Result<T>) {
        result.onSuccess { value = it }.onFailure { e -> if (cause == null) { if (e is CancellationException) { cause = e } else fail(e) } else if (e !is CancellationException && cause is CancellationException && e !== cause) { val old = cause; cause = null; fail(e); if (cause == null) cause = old } }
        bodyDone = true; tryFinish()
    }
    fun tryFinish() {
        if (done || !bodyDone || kids.isNotEmpty()) return
        done = true
        val c = cause
        if (c != null && c !is CancellationException && !handled && !scoped && name == "StandaloneCoroutine") {
            val h = context?.get(CoroutineExceptionHandler)
            if (h != null) h.handleException(context!!, c) else zzUncaught(c)
        }
        for (a in after.toList()) a(c)
        parent?.let { it.kids.remove(this); it.tryFinish() }
    }
    override fun invokeOnCompletion(handler: (Throwable?) -> Unit) { if (done) handler(cause) else after.add(handler) }
    override suspend fun join() { start(); if (!done) zzWait<Unit> { w -> after.add { w.resume(Unit) } } else zzCheck() }
    @Suppress("UNCHECKED_CAST")
    override fun getCompleted(): T { if (!done) throw IllegalStateException("This job has not completed yet"); cause?.let { throw it }; return value as T }
    override suspend fun await(): T { start(); if (!done) zzWait<Unit> { w -> w.source = this; after.add { w.resume(Unit) } }; return getCompleted() }
    override fun complete(): Boolean { if (bodyDone) return false; bodyDone = true; tryFinish(); return true }
    override fun complete(value: T): Boolean { if (bodyDone) return false; this.value = value; bodyDone = true; tryFinish(); return true }
    override fun completeExceptionally(exception: Throwable): Boolean { if (bodyDone) return false; handled = true; if (cause == null) cause = exception; bodyDone = true; tryFinish(); return true }
    override fun toString() = name + "{" + (if (done) (if (cause != null) "Cancelled" else "Completed") else if (cause != null) "Cancelling" else if (lazy != null) "New" else "Active") + "}"
}
fun Job(parent: Job? = null): CompletableJob = ZzJob<Unit>(parent as ZzJob<*>?, name = "JobImpl")
fun SupervisorJob(parent: Job? = null): CompletableJob = ZzJob<Unit>(parent as ZzJob<*>?, supervisor = true, name = "SupervisorJobImpl")
fun <T> CompletableDeferred(parent: Job? = null): CompletableDeferred<T> = ZzJob(parent as ZzJob<*>?, name = "CompletableDeferredImpl")

class ZzWait<T>(val next: kotlin.coroutines.Continuation<T>, val job: ZzJob<*>?) {
    var over = false; var source: ZzJob<*>? = null; var onStop: (() -> Unit)? = null
    fun resume(value: T) { if (over) return; over = true; job?.waits?.remove(this); ZzLoop.post(0) { next.resumeWith(if (job?.cause != null) Result.failure(source?.cause ?: job.stop()) else Result.success(value)) } }
    fun cancel(why: Throwable) { if (over) return; over = true; job?.waits?.remove(this); onStop?.invoke(); ZzLoop.post(0) { next.resumeWith(Result.failure(source?.cause ?: why)) } }
}
suspend fun zzJob(): ZzJob<*>? = kotlin.coroutines.coroutineContext[Job] as? ZzJob<*>
suspend fun zzCheck() { val j = zzJob(); if (j?.cause != null) throw j.stop() }
suspend fun <T> zzWait(start: (ZzWait<T>) -> Unit): T {
    zzCheck()
    return kotlin.coroutines.suspendCoroutine { c -> val j = c.context[Job] as? ZzJob<*>; val w = ZzWait(c, j); j?.waits?.add(w); start(w) }
}
interface CancellableContinuation<in T> : kotlin.coroutines.Continuation<T> { val isActive: Boolean; fun invokeOnCancellation(handler: (Throwable?) -> Unit) }
suspend fun <T> suspendCancellableCoroutine(block: (CancellableContinuation<T>) -> Unit): T = zzWait { w ->
    block(object : CancellableContinuation<T> {
        override val context get() = w.next.context
        override val isActive get() = !w.over
        override fun invokeOnCancellation(handler: (Throwable?) -> Unit) { w.onStop = { handler(null) } }
        override fun resumeWith(result: Result<T>) { result.onSuccess { w.resume(it) }.onFailure { w.cancel(it) } }
    })
}
suspend fun delay(timeMillis: Long) { if (timeMillis <= 0) { zzCheck(); return }; zzWait<Unit> { w -> val t = ZzLoop.post(timeMillis) { w.resume(Unit) }; w.onStop = { ZzLoop.drop(t) } } }
suspend fun delay(duration: kotlin.time.Duration) = delay(if (duration.isPositive()) maxOf(1L, duration.inWholeMilliseconds) else 0L)
suspend fun yield() = zzWait<Unit> { it.resume(Unit) }
suspend fun awaitCancellation(): Nothing = zzWait { }

interface CoroutineScope { val coroutineContext: kotlin.coroutines.CoroutineContext }
class ZzScope(override val coroutineContext: kotlin.coroutines.CoroutineContext) : CoroutineScope
fun CoroutineScope(context: kotlin.coroutines.CoroutineContext): CoroutineScope = ZzScope(if (context[Job] != null) context else context + Job())
fun MainScope(): CoroutineScope = ZzScope(SupervisorJob() + Dispatchers.Main)
object GlobalScope : CoroutineScope { override val coroutineContext get() = kotlin.coroutines.EmptyCoroutineContext }
val CoroutineScope.isActive: Boolean get() = coroutineContext[Job]?.isActive ?: true
val kotlin.coroutines.CoroutineContext.isActive: Boolean get() = this[Job]?.isActive ?: true
val kotlin.coroutines.CoroutineContext.job: Job get() = this[Job]!!
fun kotlin.coroutines.CoroutineContext.ensureActive() { this[Job]?.ensureActive() }
fun CoroutineScope.ensureActive() = coroutineContext.ensureActive()
suspend fun currentCoroutineContext() = kotlin.coroutines.coroutineContext
operator fun CoroutineScope.plus(context: kotlin.coroutines.CoroutineContext): CoroutineScope = ZzScope(coroutineContext + context)
fun CoroutineScope.cancel(cause: CancellationException? = null) { (coroutineContext[Job] ?: throw IllegalStateException("Scope cannot be cancelled because it does not have a job")).cancel(cause) }
fun CoroutineScope.cancel(message: String, cause: Throwable? = null) = cancel(CancellationException(message, cause))
open class CoroutineDispatcher(val name: String) : kotlin.coroutines.AbstractCoroutineContextElement(CoroutineDispatcher) { companion object Key : kotlin.coroutines.CoroutineContext.Key<CoroutineDispatcher>; override fun toString() = name; fun limitedParallelism(parallelism: Int) = this }
object Dispatchers { val Default = CoroutineDispatcher("Dispatchers.Default"); val IO = CoroutineDispatcher("Dispatchers.IO"); val Main = CoroutineDispatcher("Dispatchers.Main"); val Unconfined = CoroutineDispatcher("Dispatchers.Unconfined") }
data class CoroutineName(val name: String) : kotlin.coroutines.AbstractCoroutineContextElement(CoroutineName) { companion object Key : kotlin.coroutines.CoroutineContext.Key<CoroutineName>; override fun toString() = "CoroutineName(" + name + ")" }
object NonCancellable : ZzJob<Unit>(null, supervisor = true, name = "NonCancellable") { override fun cancel(cause: CancellationException?) {} }
interface CoroutineExceptionHandler : kotlin.coroutines.CoroutineContext.Element { companion object Key : kotlin.coroutines.CoroutineContext.Key<CoroutineExceptionHandler>; override val key: kotlin.coroutines.CoroutineContext.Key<*> get() = Key; fun handleException(context: kotlin.coroutines.CoroutineContext, exception: Throwable) }
fun CoroutineExceptionHandler(handler: (kotlin.coroutines.CoroutineContext, Throwable) -> Unit): CoroutineExceptionHandler = object : CoroutineExceptionHandler { override fun handleException(context: kotlin.coroutines.CoroutineContext, exception: Throwable) = handler(context, exception) }
enum class CoroutineStart { DEFAULT, LAZY, ATOMIC, UNDISPATCHED }

fun <T> zzStart(outer: kotlin.coroutines.CoroutineContext, job: ZzJob<T>, start: CoroutineStart, block: suspend CoroutineScope.() -> T) {
    val context = outer + job; job.context = context
    val scope = ZzScope(context)
    val go = { if (job.cause != null && start != CoroutineStart.ATOMIC) { job.bodyDone = true; job.tryFinish() } else block.zzStartCoroutine(scope, object : kotlin.coroutines.Continuation<T> { override val context get() = context; override fun resumeWith(result: Result<T>) = job.body(result) }) }
    when (start) { CoroutineStart.LAZY -> job.lazy = { ZzLoop.post(0, go) }; CoroutineStart.UNDISPATCHED -> go(); else -> ZzLoop.post(0, go) }
}
fun CoroutineScope.launch(context: kotlin.coroutines.CoroutineContext = kotlin.coroutines.EmptyCoroutineContext, start: CoroutineStart = CoroutineStart.DEFAULT, block: suspend CoroutineScope.() -> Unit): Job {
    val all = coroutineContext + context; val job = ZzJob<Unit>(all[Job] as ZzJob<*>?); zzStart(all, job, start, block); return job
}
fun <T> CoroutineScope.async(context: kotlin.coroutines.CoroutineContext = kotlin.coroutines.EmptyCoroutineContext, start: CoroutineStart = CoroutineStart.DEFAULT, block: suspend CoroutineScope.() -> T): Deferred<T> {
    val all = coroutineContext + context; val job = ZzJob<T>(all[Job] as ZzJob<*>?, name = "DeferredCoroutine"); zzStart(all, job, start, block); return job
}
suspend fun <T> zzInner(job: ZzJob<T>, context: kotlin.coroutines.CoroutineContext, block: suspend CoroutineScope.() -> T): T {
    zzStart(context, job, CoroutineStart.UNDISPATCHED, block)
    if (!job.done) kotlin.coroutines.suspendCoroutine<Unit> { c -> job.after.add { ZzLoop.post(0) { c.resumeWith(Result.success(Unit)) } } }
    return job.getCompleted()
}
suspend fun <T> coroutineScope(block: suspend CoroutineScope.() -> T): T { zzCheck(); val c = kotlin.coroutines.coroutineContext; return zzInner(ZzJob(c[Job] as ZzJob<*>?, scoped = true, name = "ScopeCoroutine"), c, block) }
suspend fun <T> supervisorScope(block: suspend CoroutineScope.() -> T): T { zzCheck(); val c = kotlin.coroutines.coroutineContext; return zzInner(ZzJob(c[Job] as ZzJob<*>?, supervisor = true, scoped = true, name = "SupervisorCoroutine"), c, block) }
suspend fun <T> withContext(context: kotlin.coroutines.CoroutineContext, block: suspend CoroutineScope.() -> T): T {
    val c = kotlin.coroutines.coroutineContext + context; (c[Job] as ZzJob<*>?)?.let { if (it.cause != null) throw it.stop() }
    return zzInner(ZzJob((c[Job] as ZzJob<*>?).takeIf { it !== NonCancellable }, scoped = true, name = "DispatchedCoroutine"), c, block)
}
suspend fun <T> withTimeout(timeMillis: Long, block: suspend CoroutineScope.() -> T): T {
    zzCheck(); val c = kotlin.coroutines.coroutineContext; val job = ZzJob<T>(c[Job] as ZzJob<*>?, scoped = true, name = "TimeoutCoroutine")
    if (timeMillis <= 0) { job.complete(); throw TimeoutCancellationException("Timed out immediately", job) }
    val t = ZzLoop.post(timeMillis) { job.fail(TimeoutCancellationException("Timed out waiting for " + timeMillis + " ms", job)) }
    try { return zzInner(job, c, block) } finally { ZzLoop.drop(t) }
}
suspend fun <T> withTimeout(timeout: kotlin.time.Duration, block: suspend CoroutineScope.() -> T): T = withTimeout(timeout.inWholeMilliseconds, block)
suspend fun <T> withTimeoutOrNull(timeMillis: Long, block: suspend CoroutineScope.() -> T): T? {
    var mine: Any? = null
    return try { withTimeout(timeMillis) { mine = coroutineContext[Job]; block() } } catch (e: TimeoutCancellationException) { if (e.zzOwner === mine || mine == null) null else throw e }
}
suspend fun <T> withTimeoutOrNull(timeout: kotlin.time.Duration, block: suspend CoroutineScope.() -> T): T? = withTimeoutOrNull(timeout.inWholeMilliseconds, block)
fun <T> runBlocking(context: kotlin.coroutines.CoroutineContext = kotlin.coroutines.EmptyCoroutineContext, block: suspend CoroutineScope.() -> T): T {
    val job = ZzJob<T>(context[Job] as ZzJob<*>?, scoped = true, name = "BlockingCoroutine"); zzStart(context, job, CoroutineStart.DEFAULT, block)
    while (!job.done) if (!ZzLoop.step()) throw IllegalStateException("This program waits for ever: no coroutine can go on.")
    return job.getCompleted()
}
suspend fun joinAll(vararg jobs: Job) = jobs.forEach { it.join() }
suspend fun Collection<Job>.joinAll() = forEach { it.join() }
suspend fun <T> awaitAll(vararg deferreds: Deferred<T>): List<T> = deferreds.asList().awaitAll()
suspend fun <T> Collection<Deferred<T>>.awaitAll(): List<T> {
    if (isEmpty()) return emptyList()
    zzWait<Unit> { w -> var open = size; for (d in this) { d.start(); d.invokeOnCompletion { why -> if (why != null) w.cancel(why) else if (--open == 0) w.resume(Unit) } } }
    return map { it.getCompleted() }
}

interface Mutex { val isLocked: Boolean; suspend fun lock(owner: Any? = null); fun tryLock(owner: Any? = null): Boolean; fun unlock(owner: Any? = null) }
fun Mutex(locked: Boolean = false): Mutex = ZzMutex(Semaphore(1, if (locked) 1 else 0))
class ZzMutex(val s: Semaphore) : Mutex { override val isLocked get() = s.availablePermits == 0; override suspend fun lock(owner: Any?) = s.acquire(); override fun tryLock(owner: Any?) = s.tryAcquire(); override fun unlock(owner: Any?) { check(isLocked) { "This mutex is not locked" }; s.release() } }
suspend inline fun <T> Mutex.withLock(owner: Any? = null, action: () -> T): T { lock(owner); try { return action() } finally { unlock(owner) } }
interface Semaphore { val availablePermits: Int; suspend fun acquire(); fun tryAcquire(): Boolean; fun release() }
fun Semaphore(permits: Int, acquiredPermits: Int = 0): Semaphore = object : Semaphore {
    var free = permits - acquiredPermits; val line = ArrayList<ZzWait<Unit>>()
    override val availablePermits get() = free
    override fun tryAcquire(): Boolean { if (free <= 0) return false; free--; return true }
    override suspend fun acquire() { zzCheck(); if (!tryAcquire()) zzWait<Unit> { w -> line.add(w); w.onStop = { line.remove(w) } } }
    override fun release() { check(line.isNotEmpty() || free < permits) { "The number of released permits cannot be greater than " + permits }; val w = line.removeFirstOrNull(); if (w != null) w.resume(Unit) else free++ }
}
suspend inline fun <T> Semaphore.withPermit(action: () -> T): T { acquire(); try { return action() } finally { release() } }

class ClosedReceiveChannelException(message: String?) : NoSuchElementException(message)
class ClosedSendChannelException(message: String?) : IllegalStateException(message)
class ChannelResult<out T>(val zz: Any?, val isSuccess: Boolean, val isClosed: Boolean) { val isFailure get() = !isSuccess; @Suppress("UNCHECKED_CAST") fun getOrNull(): T? = if (isSuccess) zz as T else null }
interface SendChannel<in E> { val isClosedForSend: Boolean; suspend fun send(element: E); fun trySend(element: E): ChannelResult<Unit>; fun close(cause: Throwable? = null): Boolean }
interface ReceiveChannel<out E> { val isClosedForReceive: Boolean; val isEmpty: Boolean; suspend fun receive(): E; suspend fun receiveCatching(): ChannelResult<E>; fun tryReceive(): ChannelResult<E>; operator fun iterator(): ChannelIterator<E>; fun cancel(cause: CancellationException? = null) }
interface ChannelIterator<out E> { suspend operator fun hasNext(): Boolean; operator fun next(): E }
interface Channel<E> : SendChannel<E>, ReceiveChannel<E> { companion object { const val UNLIMITED = Int.MAX_VALUE; const val RENDEZVOUS = 0; const val CONFLATED = -1; const val BUFFERED = -2 } }
enum class BufferOverflow { SUSPEND, DROP_OLDEST, DROP_LATEST }
fun <E> Channel(capacity: Int = 0, onBufferOverflow: BufferOverflow = BufferOverflow.SUSPEND): Channel<E> = ZzChannel(when (capacity) { -1 -> 1; -2 -> 64; else -> capacity }, if (capacity == -1) BufferOverflow.DROP_OLDEST else onBufferOverflow)
class ZzChannel<E>(val room: Int, val full: BufferOverflow) : Channel<E> {
    val items = ArrayDeque<E>(); val senders = ArrayList<Pair<E, ZzWait<Unit>>>(); val takers = ArrayList<ZzWait<Any?>>(); var closed = false; var cause: Throwable? = null; var onCancel: (() -> Unit)? = null
    object End
    override val isClosedForSend get() = closed
    override val isClosedForReceive get() = closed && items.isEmpty() && senders.isEmpty()
    override val isEmpty get() = items.isEmpty() && senders.isEmpty()
    override fun trySend(element: E): ChannelResult<Unit> {
        if (closed) return ChannelResult(null, false, true)
        val t = takers.removeFirstOrNull()
        if (t != null) t.resume(element) else if (items.size < room) items.addLast(element) else if (full == BufferOverflow.DROP_OLDEST) { items.removeFirst(); items.addLast(element) } else if (full != BufferOverflow.DROP_LATEST) return ChannelResult(null, false, false)
        return ChannelResult(Unit, true, false)
    }
    override suspend fun send(element: E) {
        zzCheck()
        if (closed) throw cause ?: ClosedSendChannelException("Channel was closed")
        if (!trySend(element).isSuccess) zzWait<Unit> { w -> val p = element to w; senders.add(p); w.onStop = { senders.remove(p) } }
    }
    fun take(): Any? {
        if (items.isNotEmpty()) { val x = items.removeFirst(); senders.removeFirstOrNull()?.let { items.addLast(it.first); it.second.resume(Unit) }; return x }
        val s = senders.removeFirstOrNull() ?: return End
        s.second.resume(Unit); return s.first
    }
    suspend fun takeOrEnd(): Any? { zzCheck(); val x = take(); if (x !== End) return x; if (closed) { cause?.let { throw it }; return End }; return zzWait<Any?> { w -> takers.add(w); w.onStop = { takers.remove(w) } }.also { if (it === End) cause?.let { c -> throw c } } }
    @Suppress("UNCHECKED_CAST") override suspend fun receive(): E { val x = takeOrEnd(); if (x === End) throw ClosedReceiveChannelException("Channel was closed"); return x as E }
    override suspend fun receiveCatching(): ChannelResult<E> { val x = takeOrEnd(); return if (x === End) ChannelResult(null, false, true) else ChannelResult(x, true, false) }
    override fun tryReceive(): ChannelResult<E> { val x = take(); return if (x === End) ChannelResult(null, false, closed) else ChannelResult(x, true, false) }
    override fun close(cause: Throwable?): Boolean { if (closed) return false; closed = true; this.cause = cause; for (t in takers.toList()) t.resume(End); takers.clear(); return true }
    override fun cancel(cause: CancellationException?) { val why = cause ?: CancellationException("Channel was cancelled"); close(why); items.clear(); for (s in senders.toList()) s.second.cancel(why); senders.clear(); onCancel?.invoke() }
    @Suppress("UNCHECKED_CAST") override fun iterator() = object : ChannelIterator<E> { var x: Any? = End; override suspend fun hasNext(): Boolean { x = takeOrEnd(); return x !== End }; override fun next(): E = x as E }
}
suspend inline fun <E> ReceiveChannel<E>.consumeEach(action: (E) -> Unit) { for (x in this) action(x) }
suspend fun <E> ReceiveChannel<E>.toList(): List<E> { val all = ArrayList<E>(); for (x in this) all.add(x); return all }
interface ProducerScope<in E> : CoroutineScope, SendChannel<E> { val channel: SendChannel<E> }
class ZzProducer<E>(override val channel: Channel<E>, override val coroutineContext: kotlin.coroutines.CoroutineContext) : ProducerScope<E>, SendChannel<E> by channel
fun <E> CoroutineScope.produce(context: kotlin.coroutines.CoroutineContext = kotlin.coroutines.EmptyCoroutineContext, capacity: Int = 0, block: suspend ProducerScope<E>.() -> Unit): ReceiveChannel<E> {
    val ch = Channel<E>(capacity); val job = launch(context) { ZzProducer(ch, coroutineContext).block() }; job.invokeOnCompletion { ch.close(it) }; (ch as ZzChannel<E>).onCancel = { job.cancel() }; return ch
}
`;

/** Flows: kotlinx.coroutines.flow. Added only when a program imports it. */
export const FLOWS = String.raw`
fun interface FlowCollector<in T> { suspend fun emit(value: T) }
interface Flow<out T> { suspend fun collect(collector: FlowCollector<T>) }
suspend fun Flow<*>.collect() = collect { }
class ZzFlow<T>(val block: suspend FlowCollector<T>.() -> Unit) : Flow<T> { override suspend fun collect(collector: FlowCollector<T>) { FlowCollector<T> { zzCheck(); collector.emit(it) }.block() } }
fun <T> flow(block: suspend FlowCollector<T>.() -> Unit): Flow<T> = ZzFlow(block)
fun <T> flowOf(vararg elements: T): Flow<T> = flow { for (x in elements) emit(x) }
fun <T> emptyFlow(): Flow<T> = flow { }
fun <T> Iterable<T>.asFlow(): Flow<T> = flow { for (x in this@asFlow) emit(x) }
fun <T> Sequence<T>.asFlow(): Flow<T> = flow { for (x in this@asFlow) emit(x) }
suspend fun <T> FlowCollector<T>.emitAll(flow: Flow<T>) = flow.collect(this)
class ZzEnough(val owner: Any) : CancellationException("Flow was aborted, no more elements needed")
fun <T, R> Flow<T>.transform(transform: suspend FlowCollector<R>.(T) -> Unit): Flow<R> = flow { this@transform.collect { transform(it) } }
fun <T, R> Flow<T>.map(transform: suspend (T) -> R): Flow<R> = flow { this@map.collect { emit(transform(it)) } }
fun <T, R : Any> Flow<T>.mapNotNull(transform: suspend (T) -> R?): Flow<R> = flow { this@mapNotNull.collect { x -> transform(x)?.let { emit(it) } } }
fun <T> Flow<T>.filter(predicate: suspend (T) -> Boolean): Flow<T> = flow { this@filter.collect { if (predicate(it)) emit(it) } }
fun <T : Any> Flow<T?>.filterNotNull(): Flow<T> = flow { this@filterNotNull.collect { if (it != null) emit(it) } }
fun <T> Flow<T>.onEach(action: suspend (T) -> Unit): Flow<T> = flow { this@onEach.collect { action(it); emit(it) } }
fun <T> Flow<T>.onStart(action: suspend FlowCollector<T>.() -> Unit): Flow<T> = flow { action(); this@onStart.collect(this) }
fun <T> Flow<T>.onEmpty(action: suspend FlowCollector<T>.() -> Unit): Flow<T> = flow { var none = true; this@onEmpty.collect { none = false; emit(it) }; if (none) action() }
fun <T> Flow<T>.onCompletion(action: suspend FlowCollector<T>.(Throwable?) -> Unit): Flow<T> = flow { try { this@onCompletion.collect(this) } catch (e: Throwable) { action(e); throw e }; action(null) }
class ZzDown(val why: Throwable) : Throwable(null, why)
fun <T> Flow<T>.catch(action: suspend FlowCollector<T>.(Throwable) -> Unit): Flow<T> = flow {
    try { this@catch.collect { x -> try { emit(x) } catch (e: Throwable) { throw ZzDown(e) } } } catch (e: ZzDown) { throw e.why } catch (e: CancellationException) { throw e } catch (e: Throwable) { action(e) }
}
fun <T> Flow<T>.retry(retries: Long = Long.MAX_VALUE, predicate: suspend (Throwable) -> Boolean = { true }): Flow<T> = retryWhen { e, n -> n < retries && predicate(e) }
fun <T> Flow<T>.retryWhen(predicate: suspend FlowCollector<T>.(Throwable, Long) -> Boolean): Flow<T> = flow {
    var n = 0L
    while (true) { var why: Throwable? = null; this@retryWhen.catch { why = it }.collect(this); val e = why ?: break; if (!predicate(e, n++)) throw e }
}
fun <T> Flow<T>.take(count: Int): Flow<T> { require(count > 0) { "Requested element count " + count + " should be positive" }; return flow { val me = Any(); var n = 0; try { this@take.collect { emit(it); if (++n == count) throw ZzEnough(me) } } catch (e: ZzEnough) { if (e.owner !== me) throw e } } }
fun <T> Flow<T>.takeWhile(predicate: suspend (T) -> Boolean): Flow<T> = flow { val me = Any(); try { this@takeWhile.collect { if (predicate(it)) emit(it) else throw ZzEnough(me) } } catch (e: ZzEnough) { if (e.owner !== me) throw e } }
fun <T> Flow<T>.drop(count: Int): Flow<T> = flow { var n = 0; this@drop.collect { if (n++ >= count) emit(it) } }
fun <T> Flow<T>.withIndex(): Flow<IndexedValue<T>> = flow { var n = 0; this@withIndex.collect { emit(IndexedValue(n++, it)) } }
fun <T> Flow<T>.distinctUntilChanged(): Flow<T> = flow { var last: Any? = ZzChannel.End; this@distinctUntilChanged.collect { if (last === ZzChannel.End || last != it) { last = it; emit(it) } } }
fun <T, R> Flow<T>.scan(initial: R, operation: suspend (R, T) -> R): Flow<R> = flow { var sum = initial; emit(sum); this@scan.collect { sum = operation(sum, it); emit(sum) } }
fun <T, R> Flow<T>.runningFold(initial: R, operation: suspend (R, T) -> R): Flow<R> = scan(initial, operation)
suspend fun <T> Flow<T>.toList(destination: MutableList<T> = ArrayList()): List<T> { collect { destination.add(it) }; return destination }
suspend fun <T> Flow<T>.toSet(): Set<T> = toList().toSet()
suspend fun <T> Flow<T>.count(): Int { var n = 0; collect { n++ }; return n }
suspend fun <T, R> Flow<T>.fold(initial: R, operation: suspend (R, T) -> R): R { var sum = initial; collect { sum = operation(sum, it) }; return sum }
suspend fun <T> Flow<T>.reduce(operation: suspend (T, T) -> T): T { var sum: Any? = ZzChannel.End; @Suppress("UNCHECKED_CAST") collect { sum = if (sum === ZzChannel.End) it else operation(sum as T, it) }; if (sum === ZzChannel.End) throw NoSuchElementException("Empty flow can't be reduced"); @Suppress("UNCHECKED_CAST") return sum as T }
suspend fun <T> Flow<T>.firstOrNull(): T? = take(1).toList().firstOrNull()
suspend fun <T> Flow<T>.firstOrNull(predicate: suspend (T) -> Boolean): T? = filter(predicate).firstOrNull()
suspend fun <T> Flow<T>.first(): T { val l = take(1).toList(); if (l.isEmpty()) throw NoSuchElementException("Expected at least one element"); return l[0] }
suspend fun <T> Flow<T>.first(predicate: suspend (T) -> Boolean): T = filter(predicate).first()
suspend fun <T> Flow<T>.collectIndexed(action: suspend (Int, T) -> Unit) { var n = 0; collect { action(n++, it) } }
fun <T> Flow<T>.launchIn(scope: CoroutineScope): Job = scope.launch { collect() }
fun <T> Flow<T>.flowOn(context: kotlin.coroutines.CoroutineContext): Flow<T> = this
fun <T> channelFlow(block: suspend ProducerScope<T>.() -> Unit): Flow<T> = flow { coroutineScope { val ch = produce(capacity = 64, block = block); for (x in ch) emit(x) } }
fun <T> Flow<T>.buffer(capacity: Int = 64, onBufferOverflow: BufferOverflow = BufferOverflow.SUSPEND): Flow<T> = flow { coroutineScope { val ch = Channel<T>(capacity, onBufferOverflow); launch { this@buffer.collect { ch.send(it) } }.invokeOnCompletion { ch.close(it) }; for (x in ch) emit(x) } }
fun <T> Flow<T>.conflate(): Flow<T> = buffer(Channel.CONFLATED)
fun <T, R> Flow<T>.transformLatest(transform: suspend FlowCollector<R>.(T) -> Unit): Flow<R> = channelFlow { var old: Job? = null; this@transformLatest.collect { x -> old?.cancelAndJoin(); old = launch(start = CoroutineStart.UNDISPATCHED) { FlowCollector<R> { send(it) }.transform(x) } } }
fun <T, R> Flow<T>.mapLatest(transform: suspend (T) -> R): Flow<R> = transformLatest { emit(transform(it)) }
fun <T, R> Flow<T>.flatMapLatest(transform: suspend (T) -> Flow<R>): Flow<R> = transformLatest { emitAll(transform(it)) }
fun <T, R> Flow<T>.flatMapConcat(transform: suspend (T) -> Flow<R>): Flow<R> = flow { this@flatMapConcat.collect { emitAll(transform(it)) } }
fun <T, R> Flow<T>.flatMapMerge(concurrency: Int = 16, transform: suspend (T) -> Flow<R>): Flow<R> = channelFlow { val s = Semaphore(concurrency); this@flatMapMerge.collect { x -> s.acquire(); launch { try { transform(x).collect { send(it) } } finally { s.release() } } } }
fun <T> merge(vararg flows: Flow<T>): Flow<T> = channelFlow { for (f in flows) launch { f.collect { send(it) } } }
suspend fun <T> Flow<T>.collectLatest(action: suspend (T) -> Unit) = mapLatest(action).collect()
fun <T> Flow<T>.debounce(timeoutMillis: Long): Flow<T> = flow { coroutineScope {
    val ch = produce<T> { this@debounce.collect { send(it) } }; var last: Any? = ZzChannel.End
    while (true) {
        val next = if (last === ZzChannel.End) ch.receiveCatching() else withTimeoutOrNull(timeoutMillis) { ch.receiveCatching() }
        if (next == null) { @Suppress("UNCHECKED_CAST") emit(last as T); last = ZzChannel.End } else if (next.isSuccess) last = next.getOrNull() else { @Suppress("UNCHECKED_CAST") if (last !== ZzChannel.End) emit(last as T); break }
    }
} }
fun <T> Flow<T>.debounce(timeout: kotlin.time.Duration): Flow<T> = debounce(timeout.inWholeMilliseconds)
fun <T1, T2, R> Flow<T1>.zip(other: Flow<T2>, transform: suspend (T1, T2) -> R): Flow<R> = flow { coroutineScope { val b = produce<T2> { other.collect { send(it) } }; val me = Any(); try { this@zip.collect { x -> val y = b.receiveCatching(); if (!y.isSuccess) throw ZzEnough(me); @Suppress("UNCHECKED_CAST") emit(transform(x, y.getOrNull() as T2)) } } catch (e: ZzEnough) { if (e.owner !== me) throw e }; coroutineContext[Job]!!.cancelChildren() } }
fun <R> zzCombine(flows: List<Flow<Any?>>, transform: suspend (List<Any?>) -> R): Flow<R> = channelFlow { val now = MutableList<Any?>(flows.size) { ZzChannel.End }; flows.forEachIndexed { i, f -> launch { f.collect { now[i] = it; if (now.none { x -> x === ZzChannel.End }) send(transform(now.toList())); yield() } } } }
@Suppress("UNCHECKED_CAST") fun <T1, T2, R> combine(flow: Flow<T1>, flow2: Flow<T2>, transform: suspend (T1, T2) -> R): Flow<R> = zzCombine(listOf(flow, flow2)) { transform(it[0] as T1, it[1] as T2) }
@Suppress("UNCHECKED_CAST") fun <T1, T2, T3, R> combine(flow: Flow<T1>, flow2: Flow<T2>, flow3: Flow<T3>, transform: suspend (T1, T2, T3) -> R): Flow<R> = zzCombine(listOf(flow, flow2, flow3)) { transform(it[0] as T1, it[1] as T2, it[2] as T3) }
fun <T1, T2, R> Flow<T1>.combine(flow: Flow<T2>, transform: suspend (T1, T2) -> R): Flow<R> = combine(this, flow, transform)

interface SharedFlow<out T> : Flow<T> { val replayCache: List<T> }
interface MutableSharedFlow<T> : SharedFlow<T>, FlowCollector<T> { fun tryEmit(value: T): Boolean; val subscriptionCount: StateFlow<Int> }
interface StateFlow<out T> : SharedFlow<T> { val value: T }
interface MutableStateFlow<T> : StateFlow<T>, MutableSharedFlow<T> { override var value: T; fun compareAndSet(expect: T, update: T): Boolean }
class ZzShared<T>(val replay: Int, val extra: Int, val full: BufferOverflow) : MutableSharedFlow<T> {
    val old = ArrayDeque<T>(); val open = ArrayList<Channel<T>>(); val count by lazy { MutableStateFlow(0) }
    override val replayCache get() = old.toList(); override val subscriptionCount: StateFlow<Int> get() = count
    fun keep(value: T) { if (replay > 0) { old.addLast(value); if (old.size > replay) old.removeFirst() } }
    override suspend fun emit(value: T) { zzCheck(); keep(value); for (c in open.toList()) c.send(value) }
    override fun tryEmit(value: T): Boolean { if (extra + replay == 0 && open.isNotEmpty()) return false; keep(value); for (c in open.toList()) c.trySend(value); return true }
    override suspend fun collect(collector: FlowCollector<T>): Unit { val c = Channel<T>(extra + replay, full); for (x in old) c.trySend(x); open.add(c); count.value++; try { for (x in c) collector.emit(x) } finally { open.remove(c); count.value-- } }
}
fun <T> MutableSharedFlow(replay: Int = 0, extraBufferCapacity: Int = 0, onBufferOverflow: BufferOverflow = BufferOverflow.SUSPEND): MutableSharedFlow<T> = ZzShared(replay, extraBufferCapacity, onBufferOverflow)
class ZzState<T>(first: T) : MutableStateFlow<T> {
    var now = first; val bells = ArrayList<Channel<Unit>>(); val count by lazy { MutableStateFlow(0) }
    override var value: T get() = now; set(v) { if (now != v) { now = v; for (b in bells.toList()) b.trySend(Unit) } }
    override val replayCache get() = listOf(now); override val subscriptionCount: StateFlow<Int> get() = count
    override fun compareAndSet(expect: T, update: T): Boolean { if (now != expect) return false; value = update; return true }
    override suspend fun emit(value: T) { this.value = value }
    override fun tryEmit(value: T): Boolean { this.value = value; return true }
    override suspend fun collect(collector: FlowCollector<T>): Unit { val b = Channel<Unit>(Channel.CONFLATED); bells.add(b); if (this !== count) count.value++; var last: Any? = ZzChannel.End; try { while (true) { val v = now; if (last === ZzChannel.End || last != v) { last = v; collector.emit(v) }; if (now == last) b.receive() } } finally { bells.remove(b); count.value-- } }
}
fun <T> MutableStateFlow(value: T): MutableStateFlow<T> = ZzState(value)
fun <T> MutableStateFlow<T>.asStateFlow(): StateFlow<T> = object : StateFlow<T> by this {}
fun <T> MutableSharedFlow<T>.asSharedFlow(): SharedFlow<T> = object : SharedFlow<T> by this {}
fun <T> MutableStateFlow<T>.update(function: (T) -> T) { value = function(value) }
fun <T> MutableStateFlow<T>.updateAndGet(function: (T) -> T): T { value = function(value); return value }
fun interface SharingStarted { fun zz(): Boolean; companion object { val Eagerly = SharingStarted { true }; val Lazily = SharingStarted { false }; fun WhileSubscribed(stopTimeoutMillis: Long = 0, replayExpirationMillis: Long = Long.MAX_VALUE): SharingStarted = SharingStarted { false } } }
fun <T> Flow<T>.stateIn(scope: CoroutineScope, started: SharingStarted, initialValue: T): StateFlow<T> { val s = MutableStateFlow(initialValue); scope.launch { if (!started.zz()) s.subscriptionCount.first { it > 0 }; this@stateIn.collect { s.value = it } }; return s.asStateFlow() }
fun <T> Flow<T>.shareIn(scope: CoroutineScope, started: SharingStarted, replay: Int = 0): SharedFlow<T> { val s = MutableSharedFlow<T>(replay, 64); scope.launch { if (!started.zz()) s.subscriptionCount.first { it > 0 }; this@shareIn.collect { s.emit(it) } }; return s.asSharedFlow() }
`;
