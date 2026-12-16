!!!
flight-sim
December 16, 2026
MonsterFt Flight Simulator
MonsterFt and MonsterXt working together to [24/7 fly](https://www.youtube.com/@americansmeagol/live) an F-14 using X-Plane 12 flight simulator. The simulation drives a number of F-14 stunts while also simulating a large number of hardware faults ("chaos") and showing that control of the plane is not lost.
<!--no banner-->
!!!


[MonsterFt](https://github.com/rhodey/MonsterFt) and [MonsterXt](https://github.com/rhodey/MonsterXt) working together to [24/7 fly](https://www.youtube.com/@americansmeagol/live) an F-14 using X-Plane 12 flight simulator. The simulation drives a number of F-14 stunts while also simulating a large number of hardware faults ("chaos") and showing that control of the plane is not lost.

<a href="https://www.youtube.com/@americansmeagol/live">
  <img src="https://lock.host/assets/demo-thumb.jpg" alt="Watch the 24/7 live demo" width="600">
</a>

## MonsterFt

MonsterFt survives [Cosmic Radiation](https://en.wikipedia.org/wiki/Single-event_upset) and hardware faults and builds on crowd favorites Raft and SQLite. For each command (request), every available node in a cluster executes the application and captures its change as an [SQLite Session Extension](https://sqlite.org/sessionintro.html) patchset. The command succeeds when a quorum agrees on the database change and the return value.

[DRAM Errors in the Wild](https://research.google/pubs/dram-errors-in-the-wild-a-large-scale-field-study/) reveals that even ECC RAM has an error rate of 1 error per 100 server-years (Earth). Thus a 100 server fleet is 1 error per 1 year. I'm aiming for 1 error per 100 Billion server-years and tbh Ft is already closer than you may expect!

MonsterFt plays the role of Ground Control in the simulation.

## MonsterXt

MonsterXt is MonsterFt with RAM instead of SQLite. Your drone autopilot (example) compiles from C to [WASM](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts) and at each step MonsterXt checks that the WASM-owned memory is identical. Like MonsterFt a cluster of 3 nodes needs 2 to agree and nodes that disagree are repaired online.

MonsterXt plays the role of Autopilot in the simulation and runs at 30Hz.

## Hardware

3x [Raspi Zero 2W](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) + 3x [FT2232H UART](https://www.digikey.com/en/products/detail/ftdi-future-technology-devices-international-ltd/FT2232H-MINI-MODULE/2027252) give 750 KB/s full duplex between every Xt cluster node. The Ft cluster nodes run on a Macbook Neo alongside the X-Plane 12 simulator.

![three raspberry pi zero 2w connected by uart](/assets/md-img/raspi3.jpg)

## Arch/System

Full sources [Here on GitHub](https://github.com/rhodey/MonsterXt/tree/main/demo). 3 `ft-node` and 3 `xt-node` are wrapped by 6 total `super-node`. The ft node leader commits airshow stunts and logs `record_black_box` snapshots every 1.5s. All ft nodes listen for `sync` events (cluster agreement) and forward stunts onto the RF uplink so that only 1 of 3 ft needs RF to succeed.

All xt nodes forward RF commands and IMU samples onto the leader and leader uses a TDMA-like schedule to collect RF and IMU buffers and append them to the cluster. All xt nodes run their C/WASM state machine over input buffers. Again the `sync` event is listened to for agreement, then control outputs go to `flight-bridge` which emulates 2 of 3 voting over actuator controls.

6 `super-node` basically wrap ft/xt nodes as child processes and middle-man all their cluster-wide comms and serve all RF and IMU reads so that the many different fault simulations can be stepped through. `flight-bridge` deals with X-Plane UDP API and `demo` is the parent/root that spawns everything and orchestrates the chaos schedule.

## Benchmark

Ft latency **1.6ms, 2.5ms** (Same-AZ, Multi-AZ commit) dropped to **0.8ms, 1.4ms** (p95) since last writing. And Ft throughput **108k, 97k CMD/s** climbed to **213k, 195k CMD/s** (batch 1024). Xt newly introduced does **0.2ms** and **626k CMD/s** (batch 1024) on loopback/localhost. Xt may be deployed with a wider variety of transports versus Ft so loopback I think is the right measure to provide.