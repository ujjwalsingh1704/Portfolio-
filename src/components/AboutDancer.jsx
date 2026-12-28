import { useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Quaternion, Vector3 } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const modelUrl = '/models/tenhun_falling_spaceman_fanart.glb';

export default function AboutDancer() {
  const { scene } = useGLTF(modelUrl);
  const dancer = useRef();
  const rig = useMemo(() => {
    // Each canvas needs its own skeleton and joint rotations.
    const model = clone(scene);
    const skinnedMeshes = [];
    const accessories = new Set(['Plane_0', 'Cube009_0', 'Cube011_0']);
    const joints = {};
    model.traverse((object) => {
      if (object.isBone) joints[object.name.replace(/[^a-z0-9]/gi, '').toLowerCase()] = object;
      if (object.isSkinnedMesh) {
        // The source artwork includes a keyboard, instruments and floating debris.
        // Keep the astronaut and backpack for the About and Journey scenes.
        if (accessories.has(object.name)) object.visible = false;
        object.frustumCulled = false;
        skinnedMeshes.push(object);
      }
    });
    const names = [
      'spine', 'upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R',
      'thigh.L', 'thigh.R', 'shin.L', 'shin.R',
    ];
    const bones = Object.fromEntries(names.map((name) => {
      const bone = joints[(name + '_metarig').replace(/[^a-z0-9]/gi, '').toLowerCase()];
      return [name, bone && { bone, rest: bone.quaternion.clone() }];
    }));
    return { model, bones, skinnedMeshes, axis: new Vector3(), parent: new Quaternion(), turn: new Quaternion() };
  }, [scene]);

  useFrame(({ clock }) => {
    if (!dancer.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = reduced ? 0 : clock.elapsedTime * 3.2;
    const beat = Math.sin(t);
    const step = Math.cos(t);
    dancer.current.rotation.y = beat * .24;
    for (const entry of Object.values(rig.bones)) {
      if (entry) entry.bone.quaternion.copy(entry.rest);
    }
    const swing = (name, x, y, z, angle) => {
      const entry = rig.bones[name];
      if (!entry || !entry.bone.parent) return;
      entry.bone.parent.getWorldQuaternion(rig.parent).invert();
      rig.axis.set(x, y, z).normalize().applyQuaternion(rig.parent);
      rig.turn.setFromAxisAngle(rig.axis, angle);
      entry.bone.quaternion.premultiply(rig.turn);
    };
    swing('spine', 0, 0, 1, beat * .12);
    swing('upper_arm.L', 0, 0, 1, -.95 + beat * .65);
    swing('upper_arm.R', 0, 0, 1, .95 + beat * .65);
    swing('forearm.L', 1, 0, 0, -.35 - step * .18);
    swing('forearm.R', 1, 0, 0, -.35 + step * .18);
    swing('thigh.L', 1, 0, 0, beat * .22);
    swing('thigh.R', 1, 0, 0, -beat * .22);
    swing('shin.L', 1, 0, 0, Math.max(0, -beat) * .2);
    swing('shin.R', 1, 0, 0, Math.max(0, beat) * .2);
    // Refresh the cloned rig before rendering, including its skin matrices.
    dancer.current.updateWorldMatrix(true, false);
    dancer.current.updateMatrixWorld(true);
    rig.skinnedMeshes.forEach(mesh => mesh.skeleton.update());
  });

  // The model is Y-up. Its feet sit just above the platform at y = -1.04.
  return <group ref={dancer} position={[0, -1.17, 0]} scale={.9}>
    <primitive object={rig.model} />
  </group>;
}
