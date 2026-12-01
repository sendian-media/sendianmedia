import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import { Box3, Group, Mesh, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createHeroModel } from '../src/scripts/hero-model.ts';

const modelUrl = new URL('../docs/design-references/sendian-media-thumbnail.glb', import.meta.url);

async function loadModel() {
  const bytes = await fs.readFile(modelUrl);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
}

test('an empty model is rejected instead of producing an invalid scale', () => {
  assert.throws(() => createHeroModel(new Group()), /no geometry/);
});

test('the supplied GLB fits the hero, preserving geometry and glass while skipping costly chromatic dispersion', async () => {
  const { scene } = await loadModel();
  const original = scene.getObjectByName('glass-logo').children[0];
  const geometry = original.geometry;
  const material = original.material;
  const model = createHeroModel(scene);
  const bounds = new Box3().setFromObject(model);
  const size = bounds.getSize(new Vector3());
  assert.ok(bounds.getCenter(new Vector3()).length() < 1e-6);
  assert.ok(Math.abs(Math.max(size.x, size.y, size.z) - 6.5) < 1e-6);
  assert.ok(size.z > 1, 'The emblem keeps its actual extruded depth');
  assert.equal(original.geometry, geometry);
  assert.equal(original.material, material);
  assert.equal(geometry.getAttribute('position').count, 15972);
  assert.equal(material.isMeshPhysicalMaterial, true);
  assert.equal(material.transmission, 1);
  assert.equal(material.clearcoat, 1);
  assert.equal(material.dispersion, 0);
  assert.ok(material.attenuationColor.r > material.attenuationColor.g);
  model.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
});
