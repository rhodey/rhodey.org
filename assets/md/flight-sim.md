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

MonsterXt works with RAM meaning that it is a match for applications which can tolerate starting from fresh after eg power-off. Your app AKA C function will be called with `seq == 1 && idx == 0` at the right times.

MonsterXt plays the role of Autopilot in the simulation and runs at 30Hz.

## Raspi Zero (Xt Cluster)

Full sources [Here on GitHub](https://github.com/rhodey/MonsterXt/tree/main/demo). IMU sensor readings, actuator controls, and an RF link are all simulated too. See below 3 Raspi Zero 2W wired 2 UART each. More at [Lock.host](https://lock.host/):

![three raspberry pi zero 2w connected by uart](/assets/md-img/raspi3.jpg)
