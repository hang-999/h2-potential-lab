// English companion to the editorial notes in guide.mjs. Each entry follows the
// same experiment and transfer problem. The original notebooks remain separate.
const note=(title,thesis,steps,example,exercise,answer)=>({title,thesis,steps,example,exercise,answer});
export const guideEn={
'01a':note('Two tests for a rigid motion','Energy and dipole require different comparisons after the same change of atomic coordinates.',
['Subtract two transformed positions to cancel the translation. Orthogonality of the rotation preserves their distance.','Expand the dipole sum in the new positions. Translation contributes the total charge times the displacement.','Freeze the model and compare both configurations. Record symmetry residuals separately from errors against labels.'],
'Put −e at the origin and +e at (1,0,0) Å. Translating both by 2 Å along y preserves the dipole (1,0,0) eÅ. A quarter turn about z gives (0,1,0) eÅ. The five-charge example has residual 2.22 × 10⁻¹⁶.',
'Add +e at the origin, then translate all charges by 3 Å along x. What extra term enters the test?',
'The total charge is +e. The dipole gains (3,0,0) eÅ. Include the translation times the net charge, or specify the origin.'),

'01b':note('Tracking features with representation matrices','One group element can act on points, vectors or matrices. Its representation must preserve the order of composition.',
['Transform both indices of the Cartesian tensor to obtain RT Rᵀ; flattening gives the nine-dimensional action R⊗R.','Independent blocks give invariant subspaces. A direct sum specifies a separate transformation for each block, including its inversion parity.','Check the composition identity directly. An integral estimated by random rotations also has sampling error.'],
'Rotating diag(2,1,0) by 90° about z gives diag(1,2,0); both traces are 3. The saved nine-dimensional composition test differs by at most 1.11 × 10⁻¹⁶.',
'Can proper rotations distinguish a nonzero 1o vector from a 1e vector? Propose a further measurement.',
'Invert the coordinates. Proper rotations act identically on these two types; inversion multiplies 1o by −1 and 1e by +1.'),

'02a':note('Reading a type string and its storage layout','Multiplicity counts copies; angular degree gives the number of components in each copy.',
['Multiply each multiplicity by 2ℓ+1 and concatenate in the declared order.','Use irreps.slices() to locate each block. Reshape into batch, multiplicity and component axes before rotating.','Test inversion as well as rotation. The cross product of two polar vectors is axial; their scalar triple product with a third polar vector is odd.'],
'16×0e + 8×1o contains 24 copies and 40 numbers. In 2×0e + 2×1o + 1×2e the vector slice x[:,2:8] reshapes to (4,2,3) for four samples.',
'The scalar triple product (a×b)·c is declared 0e and passes proper rotations. Why does inversion expose an error?',
'The cross product stays fixed when a and b reverse, but c changes sign. The output has type 0o.'),

'02b':note('Harmonics of a single bond','A direction maps to one block per angular degree. Rotations mix components within each block.',
['Normalize the input to a unit vector for an angular experiment. Degrees 0, 1 and 2 give 1, 3 and 5 real components.','Input normalization removes the length factor r to the power ℓ. On a unit sphere the component, norm and integral conventions give different block norms.','Compare rotations using the same real basis and normalization. Inversion contributes a factor (−1) to the power ℓ.','Distinguish the pointwise squared norm from an integral over all directions. With component normalization the angular Gram integral is divided by 4π.'],
'At u=(0,0.6,0.8) the component-normalized degree-one block is √3u≈(0,1.039,1.386), squared norm 3. Degree two gives approximately (0,0,0.089,1.859,1.239), squared norm 5 before rounding.',
'Use 2u with input normalization disabled. Predict the squared norm for degree two and the signs under inversion for degrees two and three.',
'Each degree-two component gains a factor of 4, so its block has squared norm 80. Inversion preserves degree two and reverses degree three. Restoring input normalization gives 5 again.'),

'03a':note('Splitting nine products into 1 + 3 + 5','Two polar vectors produce an even scalar, an axial vector and an even traceless symmetric tensor.',
['Build the outer product with the first index from the first vector.','Split into the trace, antisymmetric part and symmetric traceless part. Swapping the two vectors changes only the sign of the antisymmetric part.','Check both rotation and parity. The antisymmetric block has type 1e; normalization of its components depends on the chosen orthonormal basis.'],
'With u=eₓ and v=eᵧ the trace is zero. The symmetric and antisymmetric parts each carry one half of the squared Frobenius norm.',
'Set u=v=eₓ. Compute the trace, antisymmetric and traceless symmetric matrices, then compare the normalized scalar with the dot product.',
'T=diag(1,0,0). The trace block is I/3, the antisymmetric part vanishes and the traceless matrix is diag(2/3,−1/3,−1/3). The dot product is 1; the normalized scalar in this example is 1/√3.'),

'03b':note('Where the trainable tensor-product weights live','Clebsch–Gordan coefficients couple geometric components. Trainable weights mix the allowed copies of each type.',
['List the input and output irreps and eliminate paths with incompatible angular degree or parity.','For each legal path count the multiplicity indices over which weights are learned.','Compare weight_numel with the number of instructions; a single instruction can have multiple weights.'],
'Coupling 2×1o with 0e + 1o to produce 0e + 1o admits two vector–vector scalar weights and two vector–scalar vector weights. Sixteen samples therefore give an output of shape (16,4).',
'Count the weights of a bias-free equivariant linear map from 3×0e + 2×1o to 4×0e + 2×1o.',
'Scalar copies contribute 3×4=12 and vector copies 2×2=4, for 16 weights. Each vector-copy coefficient multiplies the identity on x, y and z so that the map commutes with rotations.'),

'04':note('A scalar gate for a vector','A pointwise scalar nonlinearity generally fails when a rotation mixes two components of the same vector.',
['Apply tanh to (1,0,0) and rotate the result by 45°.','Reverse the order of those operations and compare the two vectors.','Multiply every component by the same invariant scalar gate, then repeat the check, including inversion.'],
'The componentwise paths give tanh(1/√2)=0.6089 and tanh(1)/√2=0.5385. A common gate sigmoid(0)=1/2 gives (√2/4,√2/4,0) either way.',
'Replace the gate input by an odd scalar q. Classify q², tanh(q) and sigmoid(q) under inversion.',
'q² is even and tanh(q) is odd. Since sigmoid(−q)=1−sigmoid(q), sigmoid(q) alone has no definite parity. Multiplying a 1o vector by a 0o gate yields 1e.'),

'05a':note('A periodic edge needs an image index','Relative displacement and a lattice shift identify which periodic neighbour a directed message reads.',
['Fix which endpoint receives the message and which endpoint is the sender.','For each allowed image build the displacement from the receiver to the sender image, then apply the radius test.','Reverse an edge by swapping endpoints and negating the shift and displacement. Count directed edges before aggregating.'],
'The saved ethanol example has 9 atoms and 16 directed edges within 1.6 Å. The fcc copper primitive cell has twelve nearest neighbours with index pair (0,0) and twelve different shifts. The conventional four-atom cell gives 48 edges.',
'In a one-dimensional 4 Å cell the receiver lies at 0.2 Å and the sender at 3.8 Å. With cutoff 1 Å, find the shift and displacement.',
'Choose shift −1. The sender image is at −0.2 Å; the displacement from 0.2 Å is −0.4 Å. The reverse edge uses shift +1 and displacement +0.4 Å.'),

'05b':note('Follow the derivative through the cutoff','For E=g f, both the value and the derivative of the envelope matter as a neighbour leaves the graph.',
['Write the radial force as −g′f−gf′ on the inside.','Match the inner energy and force to the outer values, both zero for this edge.','Probe each side with decreasing steps. A small energy at the boundary does not determine the force there.'],
'For a cosine envelope with cutoff 4 Å and constant g=2 eV, at 2 Å the energy is 1 eV and the outward radial force is π/4 eV/Å. Both vanish at 4 Å.',
'Replace the envelope by 1−r/4 inside the same cutoff and zero outside. What forces approach the boundary?',
'The inside limit is +0.5 eV/Å and the outside limit is zero. The energy joins continuously while the force jumps.'),

'06a':note('From one directed edge to a receiver tensor','Distance sets a radial weight; direction sets a harmonic; the sending node supplies the other tensor-product input.',
['Write the displacement with the specified sender and receiver indices.','Couple the sender feature to the complete harmonic block along each allowed path.','Apply the cutoff, sum by receiver index and divide by the square root of the normalizing degree.'],
'In the saved run Y has shape (54,9), radial weights and messages each have shape (54,72), and the aggregate is (9,72). For scalar messages 2 and −1 and mean degree 4, the normalized sum is 0.5.',
'Reverse all displacement vectors while keeping sender, receiver and weights fixed. What happens to first-layer degrees 0, 1 and 2?',
'Degree one reverses. Degrees zero and two stay fixed. Dot products or two sign reversals later can hide an error at the scalar readout; inspect a single vector message.'),

'06b':note('Reading chirality from a point cloud','An observable that distinguishes mirror partners must be sensitive to inversion while respecting rotations and admissible atom permutations.',
['Use three distinguishable directions to form a scalar triple product.','Compare a proper rotation with a reflection; only the latter reverses its sign.','Check the final label transformation for each mirror pair, including how the graph aggregates repeated atom types.'],
'Three ordered unit basis vectors give triple product +1. Swapping two labels or inverting the whole configuration gives −1. The saved pseudoscalar example separates eight shapes; inversion interchanges the mirror-pair predictions.',
'Can the triple product of three arbitrarily ordered identical neighbours directly serve as a molecular label?',
'Swapping two identical neighbours reverses it. A molecular target needs physically distinguishable features or a construction with the correct permutation behaviour.'),

'07a':note('Obtaining a rotating force from scalar features','An invariant energy may depend only on distances. Differentiation with respect to Cartesian coordinates introduces bond directions into its forces.',
['Evaluate a radial filter at each edge distance and multiply by the neighbour features.','Aggregate the filtered features and sum the atomic energy readouts.','Differentiate the same scalar with respect to the coordinates; rotate the structure and compare transformed forces.'],
'For E=k(d−d₀)²/2, k=2 eV/Å² and extension 0.1 Å, E=0.01 eV. A second atom on the positive x axis feels −0.2 eV/Å. Eight atoms yield energy shape (1,) and force shape (8,3).',
'Add 0.4 eV to every atomic energy contribution. How do the energy of an eight-atom structure and its 24 force components change?',
'The total increases by 3.2 eV. All 24 derivatives of this coordinate-independent offset vanish. The energy shift scales with atom count.'),

'07b':note('Tracking an angle on a directed triplet','At fixed centre–neighbour lengths the two radial basis vectors stay fixed, while the triplet basis can distinguish different angles.',
['Draw the actual radius graph before making a distance-only comparison; the neighbour–neighbour edge may encode the angle indirectly.','Trace the incoming edge k→j and outgoing edge j→i, and form the angle using the stated directions.','Compare the same model and data with progressively fewer angular components.'],
'Bending from 60° to 90° changes the first three angular components from (1,0.5,−0.5) to (1,0,−1). One saved argon graph has 30 directed edges and 96 triplets.',
'What explicit angular information survives with n_ang=1? Must an angle model win on pairwise Lennard-Jones labels?',
'Only T₀=1 remains. Triplet connectivity and radial inputs still contribute. For this pair-generated target the observed validation errors determine the comparison.'),

'07c':note('Designing an angle ablation','A fair architecture comparison holds the data, preprocessing, loss and optimization protocol fixed and reports energy and force separately.',
['Use the same train, validation and test frames for all runs.','Keep the radial/triplet topology when turning the explicit angle channel off.','Report per-structure or per-atom energy units explicitly and use matched force units.'],
'In the recorded local comparison the force MAEs are 130.12, 97.47 and 167.43 meV/Å for SchNet, SimpleDimeNet and its angle ablation. Energy MAEs are 2.47, 2.00 and 3.87 meV/atom.',
'A 21-atom structure has a total-energy error of +0.021 eV. What is the per-atom absolute error? What can you infer about the force error?',
'21 meV divided by 21 atoms gives 1 meV/atom. A single energy offset contains no information about the slope error.'),

'08a':note('Checking which output types are reachable','A declared irrep acquires a signal only if an input type and an edge harmonic can reach it along an enabled coupling path.',
['Write the angular degrees and inversion parities of the first-layer scalar input and edge harmonic.','Apply angular-momentum and parity selection and inspect the enabled paths.','Use a nonzero vector at the next layer to test which additional types become reachable.'],
'In the five-atom example the radial MLP emits 16 weights per edge and the six messages have shape (6,32), since 8×1+8×3=32. The feature count changes from 48 to 40 across the gate.',
'Which previously inaccessible three-component output can a nonzero 1o input coupled with a 1o edge create?',
'1o⊗1o contains 0e, 1e and 2e. The axial-vector 1e channel becomes possible; its numerical value still depends on geometry, weights and enabled paths.'),

'08b':note('Tests to run before optimization','Geometric identities, differentiation through coordinates and persistence of parameters can all be tested on a randomly initialized potential.',
['Freeze the parameters and compare energies and transformed forces after rigid motions.','Check force components against coordinate differences and inspect the cutoff from both sides.','Save and reload the parameters and repeat the same prediction.'],
'The saved random model has maximum energy and force transformation residuals of 2.98×10⁻¹⁴ and 9.42×10⁻¹⁴. Reloading the same weights gives zero energy and force differences.',
'What happens if the distance is cached as a detached value but gives the same forward energy?',
'The radial path to the coordinates is broken. A surviving direction path may still return forces, with missing radial components. Coordinate differences expose the omitted derivative.'),

'08c':note('Differentiating a force loss','Forces already contain a coordinate derivative. Optimizing a force residual needs the derivative of that result with respect to model parameters.',
['Compute energy on coordinates that carry gradients.','Retain the derivative graph when computing forces for training.','Reduce the energy and force losses with their explicit denominators and report each in physical units.'],
'The saved local argon run reports 2.63 meV per frame at the last epoch, about 0.33 meV/atom for eight atoms, and a force MAE of 0.88 meV/Å. Rows for other architectures in the later comparison include recorded constants.',
'Take E=θx², x=2, θ=1 and reference force −3. For a single squared force residual with unit weight, find its derivative with respect to θ.',
'The predicted force is −4, its residual is −1 and its θ-derivative is −4. The loss derivative is 2(−1)(−4)=8.'),

'09a':note('Locality of one directed edge','Freeze the model and identify the atoms available inside the centre’s cutoff before inferring which energy terms can change.',
['Choose one directed edge (i,j) and keep track of its centre i.','Move a third atom outside that centre’s cutoff while keeping the local environment fixed.','Evaluate the selected term separately from other centre contributions to the total energy.'],
'In a saved five-neighbour example the harmonics have shape (5,9), the four-channel environment (1,36), and the tensor product (1,140). Three 4×0e blocks contribute twelve scalar entries at distinct offsets.',
'Place i at 0 Å, j at 1 Å and k at 2 Å with a 1.5 Å cutoff. Move k to 2.2 Å. Which energies can change?',
'The strictly local i-centred (i,j) term stays fixed. Atom k remains in the environment of j, so j-centred terms and the total energy can change.'),

'09b':note('Extracting the even scalars before readout','A flattened feature tensor may interleave even scalar and higher-order blocks. Its shape alone cannot identify which columns are safe for scalar readout.',
['Enumerate the irreps and keep actual offsets while stepping through the flat tensor.','Gather only 0e copies into the scalar mixer. Test inversion and rotation of the resulting readout.','Apply the outer cutoff to the edge energy, including any bias contribution.'],
'In the saved C–C scan, the maximum absolute difference between E and twice the atomic offset beyond cutoff is zero. This flat tail follows from locality; the aspirin data do not establish a physical C–C dissociation curve.',
'The envelope is zero at cutoff, but a final MLP has bias 0.1. What if the raw MLP output is used as the edge energy?',
'An offset may survive zero features, so deleting the edge can jump the energy. Multiplying the readout by an envelope with zero value and derivative at cutoff joins both energy and force smoothly.'),

'10a':note('Counting the terms in a density product','Multiplying neighbour sums generates ordered tuples. The same neighbour may appear several times in one term.',
['Write the neighbour identity beside each factor before multiplying.','Separate diagonal terms from cross terms and count both cross orderings.','Use inversion to check the parity of a contraction independently of the index counting.'],
'For two neighbour amplitudes 2 and 3, A²=25 contains 13 from diagonal terms and 12 from ordered cross terms. A saved odd contraction of three radial channels changes from −0.001580 to +0.001580 under inversion.',
'If you keep only the unordered product 2×3, which terms of A² have you missed? What does a separate inversion test check?',
'The reverse product contributes 6 and the diagonal contributes 13, so 19 is missing. Inversion tests the output parity; it need not detect incorrect counts.'),

'10b':note('Separating correlation order, angular degree and depth','A layer pools neighbours into A features and couples products of A into B. The number of factors and the number of graph hops answer different questions.',
['Choose the angular degree of each feature block.','Count the A factors in a B term at one centre and allow repeated neighbour indices.','After each graph layer trace dependencies to the previous layer, respecting the actual cutoff graph.'],
'For correlation order two the chapter’s body-order upper-bound recursion gives 1, then 3, then 7 over two layers. At cutoff 5 Å two hops span at most 10 Å if the required edges exist.',
'With only a centre and two neighbours, can a single layer of correlation order three produce a four-distinct-atom term? A product with three neighbour factors?',
'There are only three distinct atoms. Three factors are possible because the same neighbour can occur more than once, including all three indices equal.'),

'12a':note('Comparing equivalent operators across libraries','Agreement requires the same group, basis, normalization and storage order as well as matching tensor dimensions.',
['Label the multiplicity and component axes explicitly.','Test the layout conversion and its inverse on distinct entries, then compare actual component outputs.','Test proper rotations and inversion before timing equivalent operations.'],
'For 2×1o, the sequence (0,1,2,3,4,5) stores the arrows (0,1,2) and (3,4,5). In ir_mul order it becomes (0,3,1,4,2,5). The saved double-precision harmonic comparison differs by at most 6.66×10⁻¹⁶.',
'Reshape the original sequence directly to (3,2) and read the columns. Would checking only a (4,128) to (4,64) output shape expose the mistake?',
'The recovered arrows are (0,2,4) and (1,3,5). Both batch size and feature dimension can still agree. Test a transpose round trip, numerical outputs and their transformations.')
};
