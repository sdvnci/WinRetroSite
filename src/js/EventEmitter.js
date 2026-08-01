/**
 * Lightweight event emitter used by Window and Timer.
 * @class EventEmitter
 */
export default class EventEmitter {
	/**
	 * @private
	 * @type {Object.<string, Function[]>}
	 */
	#listeners = {};

	/**
	 * Register an event listener.
	 * @param {string} event
	 * @param {Function} callback
	 */
	on(event, callback) {
		if (!this.#listeners[event]) this.#listeners[event] = [];
		this.#listeners[event].push(callback);
	}

	/**
	 * Emit an event to all registered listeners.
	 * @param {string} event
	 * @param {*} [data]
	 */
	emit(event, data) {
		if (this.#listeners[event])
			this.#listeners[event].forEach((cb) => cb(data));
	}
}
