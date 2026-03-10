// Guard factory — creates a GuardFn from an async predicate
// Guards answer a yes/no question: allowed or not. false → 401/403, true → continue
// TODO: implement createGuard(fn) — wraps the predicate, optionally attaches metadata
