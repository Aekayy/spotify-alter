/**
 * The registered name of the worklet processor.
 *
 * Its own module so both sides can import it without the app ever pulling in
 * worklet-entry, which calls registerProcessor at module scope and would throw
 * the moment it was evaluated on the main thread.
 */
export const PROCESSOR_NAME = 'vibe-processor'
