import Events from '../Events.js';

function assert(desc, cond) {
    console[cond === true ? 'log' : 'error'](desc, cond);
    
    if (cond !== true) {
        console.error('CONDITION FAIL');
        process.exit(1);
    }
}

const runs = {
    'event 1': 0,
    'event 2': 0,
    'event 2.namespaced': 0,
    'event 3': 0,
    'event 4': 0,
    'event 5': 0,
    // "for" feature
    'event 1 for SOMETHING': 0,
    'event 2 for SOMETHING': 0,
    'event 2.namespaced for SOMETHING': 0,
    'event 3 for SOMETHING': 0,
    'event 4 for SOMETHING': 0,
};

const events = new Events([
    'event 1',
    'event 2',
    'event 2.namespaced',
    'event 3',
    'event 4',
    'event 5',
]);

events.on('event 1', data => {
    runs['event 1']++;
})
.on('event 2', data => {
    runs['event 2']++;
})
.on('event 2.namespaced', data => {
    runs['event 2.namespaced']++;
})
.once('event 3', data => {
    runs['event 3']++;
})
.on('event 4', data => {
    runs['event 4']++;
})
.on('event 5', data => {
    runs['event 5']++;
})
.remove('event 4')
.trigger('event 1', {event: 1})
.trigger('event 2', {event: 2})
.trigger('event 2.namespaced', {event: '2.namespaced'})
.trigger('event 3', {event: 3})
.trigger('event 3', {event: 3})
.trigger('event 4', {event: 4})

// everytime you call ".on" over an event object
// it will add the callback to that object
// however, sometimes you may wish to set a "context" to the methods
// all methods uses called afterwards the ".for" will use the defined context
// the default context is `null`
// `event 1` triggered once for each context
// another use case: when you have a class that needs to call ".on" from another instance
// but now you need to destroy the class instance who'd called ".on"
// if you do not remove the callbacks they always get called
.for('SOMETHING')
.on('event 1', data => {
    runs['event 1 for SOMETHING']++;
})
.on('event 2', data => {
    runs['event 2 for SOMETHING']++;
})
.on('event 2.namespaced', data => {
    runs['event 2.namespaced for SOMETHING']++;
})
.once('event 3', data => {
    runs['event 3 for SOMETHING']++;
})
.on('event 4', data => {
    runs['event 4 for SOMETHING']++;
})
.remove('event 4')
.trigger('event 1', {event: 1})
.trigger('event 2', {event: 2})
.trigger('event 2.namespaced', {event: '2.namespaced'})
.trigger('event 3', {event: 3})
.trigger('event 3', {event: 3})
.trigger('event 4', {event: 4});


events.trigger('event 5', {event: 5});
events.for('SOMETHING').trigger('event 5', {event: 5});
events.for(new Date()).trigger('event 5', {event: 5});

// remove
events.remove();
events.for('SOMETHING').remove();
events.trigger('event 1', {event: 1});
events.for('SOMETHING').trigger('event 1', {event: 1});

console.log('NOTE: .trigger("event") (without namespace) executes namespaced events');
console.log('That\'s why "event 2.namespaced" ran twice');
console.log('');

assert(`event 1:                              ${runs['event 1']} === 1`, runs['event 1'] === 1);
assert(`event 2:                              ${runs['event 2']} === 1`, runs['event 2'] === 1);
assert(`event 2.namespaced:                   ${runs['event 2.namespaced']} === 2`, runs['event 2.namespaced'] === 2);
assert(`event 3:                              ${runs['event 3']} === 1`, runs['event 3'] === 1);
assert(`event 4:                              ${runs['event 4']} === 0`, runs['event 4'] === 0);
assert(`event 5:                              ${runs['event 5']} === 1`, runs['event 5'] === 1);
console.log("\nfor() feature:");
assert(`event 1 for SOMETHING:                ${runs['event 1 for SOMETHING']} === 1`, runs['event 1 for SOMETHING'] === 1);
assert(`event 2 for SOMETHING:                ${runs['event 2 for SOMETHING']} === 1`, runs['event 2 for SOMETHING'] === 1);
assert(`event 2.namespaced for SOMETHING:     ${runs['event 2.namespaced for SOMETHING']} === 2`, runs['event 2.namespaced for SOMETHING'] === 2);
assert(`event 3 for SOMETHING:                ${runs['event 3 for SOMETHING']} === 1`, runs['event 3 for SOMETHING'] === 1);
assert(`event 4 for SOMETHING:                ${runs['event 4 for SOMETHING']} === 0`, runs['event 4 for SOMETHING'] === 0);

console.log("\nALL CONDITIONS SUCCESS");