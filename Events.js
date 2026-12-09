function makeArray(obj) {
    if (Array.isArray(obj)) return obj;

    return [].slice.call([obj]);
}

const Events = function (supported_events) {
    const events = {};
    const tags = new Map();

    let tag_id_incremental = 0;

    // add supported events
    [].forEach.call(makeArray(supported_events), function (event) {
        events[event] = {};
    });

    const methods = (tag) => {
        let tag_id;

        if (tags.has(tag)) {
            tag_id = tags.get(tag);
        } else {
            tag_id = tag_id_incremental++;
            tags.set(tag, tag_id);
        }

        return {
            on: function (arr_events, callback) {
                let parent = this;

                arr_events = makeArray(arr_events);

                [].forEach.call(arr_events, function (event) {
                    let event_parts = event.split('.'),
                        event_name = event_parts[0],
                        event_namespace = event_parts.slice(1).join('.');

                    if (!events[event_name]) {
                        console.trace(parent, 'does not support "' + event_name + '" event.');
                    } else {
                        if (!events[event_name][event_namespace]) {
                            events[event_name][event_namespace] = {};
                        }

                        if (!events[event_name][event_namespace][tag_id]) {
                            events[event_name][event_namespace][tag_id] = [];
                        }

                        events[event_name][event_namespace][tag_id].push(callback);
                    }
                });

                return parent;
            },

            once: function (arr_events, callback) {
                arr_events = makeArray(arr_events);

                let parent = this,
                    // create a wrapper for 'on' method
                    new_callback = function () {
                        // remove new_callback from events
                        [].forEach.call(arr_events, function (event) {

                            let event_parts = event.split('.'),
                                event_name = event_parts[0],
                                event_namespace = event_parts.slice(1).join('.');

                            (tag === null ? [tag] : tags.keys()).forEach(tag => {
                                const tag_id = tags.get(tag);

                                events[event_name][event_namespace][tag_id] = events[event_name][event_namespace][tag_id].filter(function (cb) {
                                    return cb !== new_callback;
                                }, true);
                            })

                        });

                        // execute the callback after removing new_callback
                        // otherwise it may loop infinitely
                        callback.apply(this, arguments);
                    };

                this.on(arr_events, new_callback);

                return parent;
            },

            trigger: function (event, ...params) {
                let parent = this,
                    event_parts = event.split('.'),
                    event_name = event_parts[0],
                    event_namespace = event_parts.slice(1).join('.'),
                    callbacks;

                if (!events[event_name]) {
                    console.warn(parent, 'does not support "' + event_name + '" event.');
                    return parent;
                }

                if (!event_namespace) {
                    // trigger all events with event_name because there is no namespace
                    callbacks = (function (events) {
                        let callbacks = [];
                        Object.entries(events).forEach(([, items]) => {
                            Object.entries(items).forEach(([key, items]) => {
                                if (tag !== null && tag_id != key) return;

                                [].forEach.call(items, function (callback) {
                                    callbacks.push(callback);
                                });
                            });
                        });

                        return callbacks;

                    })(events[event_name]);
                } else {
                    callbacks = makeArray(events[event_name][event_namespace][tag_id]);
                }

                [].forEach.call(callbacks, function (callback) {
                    if (typeof callback !== 'function') return;

                    callback.apply(parent, params);
                });

                return parent;
            },

            remove: function (arr_events) {
                let parent = this;

                if (arr_events === undefined) {
                    arr_events = [];
                    for (const event_name in events) {
                        for (const event_namespace in events[event_name]) {
                            if (tag === null) {
                                for (const current_tag_id in events[event_name][event_namespace]) {
                                    if (event_namespace) {
                                        arr_events.push(`${event_name}.${event_namespace}`);
                                    } else {
                                        arr_events.push(event_name);
                                    }
                                }
                            } else if (events[event_name][event_namespace][tag_id]) {
                                if (event_namespace) {
                                    arr_events.push(`${event_name}.${event_namespace}`);
                                } else {
                                    arr_events.push(event_name);
                                }
                            }
                        }
                    }
                }

                [].forEach.call(makeArray(arr_events), function (event) {
                    if (!event) return;

                    let event_parts = event.split('.'),
                        event_name = event_parts[0],
                        event_namespace = event_parts.slice(1).join('.');

                    if (!event_namespace) {
                        events[event_name] = {};
                    } else {
                        if (!events[event_name][event_namespace]) {
                            events[event_name][event_namespace] = {};
                        }
                        events[event_name][event_namespace][tag_id] = [];
                    }

                });

                // delete unused tags
                for (const [tag, tag_id] of tags) {
                    const exists = Object.values(events).some(namespaces =>
                        Object.values(namespaces).some(event_tags =>
                            Object.prototype.hasOwnProperty.call(event_tags, tag_id)
                        )
                    );

                    if (!exists) {
                        tags.delete(tag);
                    }
                }

                return parent;
            }

            // remove: function (arr_events) {
            //     const parent = this;

            //     if (arr_events === undefined) {
            //         arr_events = [];

            //         for (const [event_name, namespaces] of Object.entries(events)) {
            //             for (const [event_namespace, tags] of Object.entries(namespaces)) {
            //                 if (tag_id === null) {
            //                     if (Object.keys(tags).length) {
            //                         arr_events.push(
            //                             event_namespace
            //                                 ? `${event_name}.${event_namespace}`
            //                                 : event_name
            //                         );
            //                     }
            //                 } else if (tags[tag_id]) {
            //                     arr_events.push(
            //                         event_namespace
            //                             ? `${event_name}.${event_namespace}`
            //                             : event_name
            //                     );
            //                 }
            //             }
            //         }
            //     }

            //     for (const event of makeArray(arr_events)) {
            //         if (!event) continue;

            //         const [event_name, ...namespace_parts] = event.split('.');
            //         const event_namespace = namespace_parts.join('.');

            //         if (!event_namespace) {
            //             events[event_name] = {};
            //             continue;
            //         }

            //         if (!events[event_name]?.[event_namespace]) continue;

            //         if (tag_id === null) {
            //             delete events[event_name][event_namespace];
            //         } else {
            //             delete events[event_name][event_namespace][tag_id];

            //             // Clean up empty namespaces
            //             if (!Object.keys(events[event_name][event_namespace]).length) {
            //                 delete events[event_name][event_namespace];
            //             }
            //         }

            //         // Clean up empty event names
            //         if (!Object.keys(events[event_name]).length) {
            //             delete events[event_name];
            //         }
            //     }

            //     // delete unused tags
            //     for (const [tag, tag_id] of tags) {
            //         const exists = Object.values(events).some(namespaces =>
            //             Object.values(namespaces).some(event_tags =>
            //                 Object.prototype.hasOwnProperty.call(event_tags, tag_id)
            //             )
            //         );

            //         if (!exists) {
            //             tags.delete(tag);
            //         }
            //     }

            //     return parent;
            // }
        };
    };

    return {
        ...methods(null),
        for: function (tag) {
            return methods(tag);
        },
    };
};

export default Events;
