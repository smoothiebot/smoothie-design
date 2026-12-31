# Movement, control and sound

Watch what happens between intent and confirmation. A control can acknowledge contact immediately while a remote result remains pending. If two outcomes look the same until a caption changes, make the distinction visible at the point of action. Test again with animation, color differences and sound each removed.

## Game feel

| Choice | Build | Test or restraint | Starting point |
| --- | --- | --- | --- |
| Responsive Controls, State Machines | Map press, release, cancel, success, refusal and retry to explicit states. Acknowledge input immediately. Commit only on authoritative acceptance. | Try two fingers, a held key, a canceled gesture, loss of focus and a late response. A single intention should produce one result. | Prototype |
| Coyote Time, Input Buffering | A short grace period after leaving a platform can forgive a late jump. A brief queue before landing can catch an early one. Consume each request exactly once. | Test both edges at different refresh rates. Do not move competitive timing boundaries silently. Clear buffered input on reset. | Prototype |
| Animation Canceling, Hit Stop | Define interruptible windows for recovery. For emphasis, briefly hold a collision pose or freeze selected visual layers. | Do not freeze input polling, accessibility feedback, audio playback or an authoritative match clock. Check chained inputs. | Prototype |
| Easing Curves, Squash & Stretch | Use velocity to describe mass. Compress a soft shape at contact, preserving a plausible volume, then recover toward rest. | Verify the shape at maximum deformation. Preserve the actual input target while its artwork moves. | Art direction |
| Anticipation, Follow-Through, Secondary Motion | Signal an upcoming autonomous action, let the primary mass settle, then let a trailing part finish. | Never delay a user's press for a wind-up. A short hold can carry meaning better than an endless idle loop. | Art direction |
| Camera Lag / Smoothing, Camera Look-Ahead | Ease camera pursuit using elapsed time. Put more space in the direction of travel. | Test sudden reversals and stops. Reduce or disable the offset if it reveals spoilers or causes discomfort. | Art direction |
| Juice, Screen Shake, Haptics / Rumble | Choose a synchronized accent that communicates the size and outcome of a change. Keep a stable reference and an explicit text or shape alternative. | Respect motion and sound preferences. Feature-detect hardware. Never depend on vibration or an autoplaying tone. | Art direction |

See the [Platformer Toolkit discussion of controls](https://gmtk.itch.io/platformer-toolkit/devlog/395523/behind-the-code). Tune grace periods in the actual game. In a timed competition, capture input order separately from presentation effects.

### Worked input study

In [Hare Mail](../../examples/skip.html) each striped edge marks the last stretch of a roof. At 120 simulation steps per second, a late jump remains valid for ten steps after leaving the edge. An early press is remembered for twelve steps before landing and consumed once. Repeated keydown events cannot pay for another hop. Try a deliberate miss and reset. Turn on the untimed route to cross the same six gaps with no scrolling, motion or precise timing.

The camera keeps the courier at the same horizontal position. The ground, nearer windows and horizon move at different rates. A landing compresses the hare briefly. The distant planes explain speed while the button stays still. For a competitive buzzer keep the input order exact and apply any expressive timing only to its visible feedback. The [tests](../../tests/hop.test.mjs) include late and early boundary cases.

## Animation and characters

| Choice | Build | Test or restraint | Starting point |
| --- | --- | --- | --- |
| Skeletal Animation, Control Rig, Retargeting | Author poses on bones through animator-friendly controls. Map the source rest pose and scale to the target skeleton before transfer. | Inspect shoulders, wrists and feet in extremes. Hand-correct mismatched proportions and twist axes. | Check the platform |
| IK (Inverse Kinematics), Full-Body IK, Foot IK / Foot Placement | Set end-effector goals and joint limits. Distribute the reach across the body for a high shelf. Pin planted feet to valid ground and adjust pelvis height. | Check knee direction, reach limits, uneven steps and contact release. A foot locked to stale ground will slide on moving platforms. | Check the platform |
| Animation Blending, Blend Spaces, Motion Matching | Blend compatible clips by direction and speed. Search a motion database when current pose and future trajectory need finer continuity. | Test slow diagonals, stops and quick turns. Sparse clip coverage or mismatched phases can create skating. | Check the platform |
| Root Motion, Motion Warping | Decide whether animation or simulation owns displacement. Adapt part of a step to a reachable target without breaking contact. | Compare the mesh with collision and game state. Never apply both movement sources twice. | Check the platform |
| Procedural Animation, Additive Animation | Layer a breathing offset, gaze or lean over a base pose with a suitable reference pose and joint mask. | Check strong opposing inputs and clamped joint limits. Keep the intended silhouette. | Prototype |
| Ragdoll, Physical Animation | Blend simulated bodies with pose targets when inertia matters. Define which joints remain actively driven. | Test contact, recovery and transitions back to authored motion. Loose joints can dominate a small gesture. | Check the platform |
| Cloth Simulation, Hair / Groom, Strand Hair | Reserve strand and fabric solves for visible secondary movement. Constrain roots, pin seams and set collision thickness. | Test a fast turn for clipping, explosive motion and temporal noise. Use cards or simplified bones at distance. | Check the platform |
| Facial Animation, Blend Shapes / Morph Targets | Combine expression deltas and joint motion around a specific thought or syllable. Keep eye direction and jaw timing coherent. | Inspect side and three-quarter views. Combined extremes can pinch lips or break eyelids. | Prototype |
| Eye Shading, Skin Shading | Relate the corneal catchlight to the main source. Separate fine specular detail from broader skin scattering. | Move the gaze and light independently. Fixed catchlights, uniform gloss and heavy smoothing flatten the face. | Check the platform |

[Animation trees](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html) demonstrate transitions, blending and root motion. Check contact in world space as well as the local pose.

## VFX and physics

| Choice | Build | Test or restraint | Starting point |
| --- | --- | --- | --- |
| Particle Systems, GPU Particles, Niagara-style VFX | Define an emitter, the per-particle update and the final renderer. Use large GPU populations only when visible at target size. | Test bounds, cancellation, spawn spikes and overlapping translucency. Keep gameplay authority separate from a cosmetic simulation. | Prototype |
| Flipbook Textures, Soft Particles | Play authored atlas frames for repeatable bursts. Fade intersections against scene depth if available. | Check frame padding, edge bleed, loop seams and contact at oblique angles. | Prototype |
| Fluid Simulation, Smoke / Fire Simulation | Use a volume or field when advection and obstacles matter. Bake an approved result for consistent replay. | Check containment, divergence, resolution and time stepping. A single stylized burst can often use a small sprite sequence. | Check the platform |
| Rigid Body Physics, Vehicle Physics | Use consistent units, plausible mass distribution and a fixed simulation step. Model suspension, contact and traction where visible. | Replay at different display rates. Check tunneling, contact jitter, wheel rotation and reset. | Check the platform |
| Soft Body, Destruction, Fracture | Use deformable constraints for flex, or pre-divide brittle objects into connected pieces. Decide when each connection releases. | Check long-term drift, collision cost and tiny fragments. Precompute a specific repeatable shot. | Check the platform |
| Impact Effects, Debris, Screen-Space Effects | Anchor the initial effect to the contact point and normal. Give fragments believable arcs and lifetimes. Keep screen accents tied to the visible event. | Inspect the onset, peak and final rest. Avoid obscuring controls or leaving particles active after navigation. | Art direction |

[Niagara's collision options](https://dev.epicgames.com/documentation/en-us/unreal-engine/gpu-raytracing-collisions-in-niagara-for-unreal-engine) illustrate why renderer support and update timing matter.

## Sound

| Choice | Build | Test or restraint | Starting point |
| --- | --- | --- | --- |
| Spatial Audio, HRTF, Ambisonics | Use a listener-relative point source for a moving bell. HRTF models directional filtering for headphones. Decode an ambisonic field for an environment that rotates with the listener. | Check coordinate conventions, listening orientation, speakers and mono. A crucial prompt needs a visual equivalent. | Check the platform |
| Occlusion / Obstruction, Reverb Zones, Convolution Reverb | Filter a blocked direct path. Blend room returns across a doorway or use a licensed impulse response to model a space. | Walk across the threshold. Remove zipper noise and avoid filtering the entire mix when a single source is hidden. | Check the platform |
| Procedural Audio, Footstep Surface Detection, Doppler Effect | Trigger sound from events and material contacts. Map speed and surface to level and timbre. Use relative radial velocity for pitch motion where appropriate. | Match the contact frame and reset velocity after teleportation. Limit repeated identical hits. | Prototype |
| Adaptive Music, Dynamic Mixing, Ambient Soundscapes | Align music changes with a phrase, duck competing layers during speech and build a bed with a specific location. | Test quiet and busy moments, loop boundaries, mute, pause, seek and recovery after losing focus. Respect playback restrictions and use licensed or original audio. | Art direction |

See [Web Audio concepts](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Basic_concepts_behind_Web_Audio_API) and [panning models](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode/panningModel). For measured cue timing and final delivery use the [motion guide](../motion.md).

## The first misunderstanding

Before arranging a HUD, separate what the player must know before input, at contact and during recovery. Decide which cue wins when two arrive together. In Hare Mail try early press, held press, mute, pause, resume and untimed play. Record the predicted action, observed input, result and first point of confusion. Could an early jump mean the window was too short or that the obstacle looked nearer than it was? Vary one cue. Keep a contrary observation. Automated input measures behavior of the program. Understanding needs a player.
