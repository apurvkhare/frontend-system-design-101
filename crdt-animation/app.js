// ——— CRDT Animation Engine ———

(function () {
    'use strict';

    // --- Helpers ---
    const $ = (sel) => document.querySelector(sel);
    const show = (el) => { if (el) el.style.display = ''; };
    const hide = (el) => { if (el) el.style.display = 'none'; };

    function charBlock(ch, id, cls = '') {
        return `<div class="char-block ${cls}"><span class="ch">${ch}</span><span class="id">${id}</span></div>`;
    }
    function plainChars(str) {
        return str.split('').map(c => `<span class="ch">${c}</span>`).join('');
    }

    // --- State ---
    let currentScene = 1;
    let currentStep = 0;
    const totalScenes = 5;

    // --- Scene Definitions ---
    // CRDT fractional IDs: H=1, E=2, L=3, L=4, O=5
    // New inserts get a fractional ID between neighbors

    const scenes = {
        1: [
            // Step 0: Initial state
            () => {
                $('#s1-alice').innerHTML = plainChars('HELLO');
                $('#s1-bob').innerHTML = plainChars('HELLO');
                $('#s1-alice-op').textContent = '';
                $('#s1-bob-op').textContent = '';
                $('#s1-alice-op').className = 'op-badge';
                $('#s1-bob-op').className = 'op-badge';
                $('#s1-arrow-a').classList.remove('show', 'crossed');
                $('#s1-arrow-b').classList.remove('show', 'crossed');
                $('#s1-result').className = 'result-area';
                $('#s1-result').textContent = '';
                $('#s1-narrative').innerHTML = 'Both Thomas and Arthur see the same document: <strong>"HELLO"</strong>';
            },
            // Step 1: Thomas inserts X at index 1
            () => {
                $('#s1-alice').innerHTML = plainChars('HXELLO');
                $('#s1-alice-op').textContent = 'INS("X", @index 1)';
                $('#s1-alice-op').className = 'op-badge active-alice';
                $('#s1-narrative').innerHTML = 'Thomas inserts <strong>"X"</strong> at index 1. His local doc becomes <strong>"HXELLO"</strong>.';
            },
            // Step 2: Arthur inserts Y at index 3
            () => {
                $('#s1-bob').innerHTML = plainChars('HELYLO');
                $('#s1-bob-op').textContent = 'INS("Y", @index 3)';
                $('#s1-bob-op').className = 'op-badge active-bob';
                $('#s1-narrative').innerHTML = 'Meanwhile, Arthur inserts <strong>"Y"</strong> at index 3. His local doc becomes <strong>"HELYLO"</strong>.';
            },
            // Step 3: Operations cross in flight
            () => {
                $('#s1-arrow-a').classList.add('show');
                $('#s1-arrow-b').classList.add('show');
                $('#s1-narrative').innerHTML = 'Both operations are sent over the network <strong>simultaneously</strong>. They were made against different document states!';
            },
            // Step 4: Arthur applies Thomas's op naively
            () => {
                $('#s1-bob').innerHTML = plainChars('HXELYLO');
                $('#s1-bob-op').textContent = 'Apply INS("X", @1) → "HXELYLO"';
                $('#s1-bob-op').className = 'op-badge active-alice';
                $('#s1-narrative').innerHTML = 'Arthur applies Thomas\'s <strong>INS("X", @1)</strong> to his doc "HELYLO" → <strong>"HXELYLO"</strong>';
            },
            // Step 5: Thomas applies Arthur's op naively — DIVERGENCE!
            () => {
                $('#s1-alice').innerHTML = plainChars('HXEYLLO');
                $('#s1-alice-op').textContent = 'Apply INS("Y", @3) → "HXEYLLO"';
                $('#s1-alice-op').className = 'op-badge active-bob';
                $('#s1-result').className = 'result-area fail';
                $('#s1-result').innerHTML = '❌ DIVERGED! Thomas sees "HXEYLLO" but Arthur sees "HXELYLO"';
                $('#s1-narrative').innerHTML = 'Thomas applies Arthur\'s <strong>INS("Y", @3)</strong> to <em>his</em> doc "HXELLO" → <strong>"HXEYLLO"</strong>. The indices were <strong>relative to a different version</strong> of the document — they have diverged!';
            },
        ],

        2: [
            // Step 0: Initial with fractional IDs
            // H=1, E=2, L=3, L=4, O=5
            () => {
                const chars = [['H', '1'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                const html = chars.map(([c, id]) => charBlock(c, id)).join('');
                $('#s2-alice').innerHTML = html;
                $('#s2-bob').innerHTML = html;
                $('#s2-alice-op').textContent = '';
                $('#s2-bob-op').textContent = '';
                $('#s2-alice-op').className = 'op-badge';
                $('#s2-bob-op').className = 'op-badge';
                $('#s2-arrow-a').classList.remove('show');
                $('#s2-arrow-b').classList.remove('show');
                $('#s2-result').className = 'result-area';
                $('#s2-result').textContent = '';
                $('#s2-narrative').innerHTML = 'Each character now has a <strong>unique, immutable fractional ID</strong>. Operations reference IDs, not positions.';
            },
            // Step 1: Thomas inserts X after H(1) → X gets id 1.5 (between H=1 and E=2)
            () => {
                const chars = [['H', '1'], ['X', '1.5'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                $('#s2-alice').innerHTML = chars.map(([c, id], i) => charBlock(c, id, i === 1 ? 'new-alice' : '')).join('');
                $('#s2-alice-op').textContent = 'INS("X", after H₁) → id: 1.5';
                $('#s2-alice-op').className = 'op-badge active-alice';
                $('#s2-narrative').innerHTML = 'Thomas inserts <strong>"X"</strong> after character <strong>H₁</strong>. Between H(1) and E(2), the new char gets fractional id <strong>1.5</strong>.';
            },
            // Step 2: Arthur inserts Y after L(3) → Y gets id 3.5 (between L=3 and L=4)
            () => {
                const chars = [['H', '1'], ['E', '2'], ['L', '3'], ['Y', '3.5'], ['L', '4'], ['O', '5']];
                $('#s2-bob').innerHTML = chars.map(([c, id], i) => charBlock(c, id, i === 3 ? 'new-bob' : '')).join('');
                $('#s2-bob-op').textContent = 'INS("Y", after L₃) → id: 3.5';
                $('#s2-bob-op').className = 'op-badge active-bob';
                $('#s2-narrative').innerHTML = 'Arthur inserts <strong>"Y"</strong> after character <strong>L₃</strong>. Between L(3) and L(4), the new char gets fractional id <strong>3.5</strong>.';
            },
            // Step 3: Ops in flight
            () => {
                $('#s2-arrow-a').classList.add('show');
                $('#s2-arrow-b').classList.add('show');
                $('#s2-narrative').innerHTML = 'Operations are exchanged. Each op says <strong>"insert after [ID]"</strong> — the ID exists regardless of other insertions!';
            },
            // Step 4: Both apply — convergence!
            // Sorted by fractional ID: H(1), X(1.5), E(2), L(3), Y(3.5), L(4), O(5) → "HXELYLO"
            () => {
                const chars = [['H', '1'], ['X', '1.5'], ['E', '2'], ['L', '3'], ['Y', '3.5'], ['L', '4'], ['O', '5']];
                const aliceHtml = chars.map(([c, id]) => {
                    let cls = id === '3.5' ? 'new-bob' : id === '1.5' ? 'new-alice' : '';
                    return charBlock(c, id, cls);
                }).join('');
                const bobHtml = chars.map(([c, id]) => {
                    let cls = id === '1.5' ? 'new-alice' : id === '3.5' ? 'new-bob' : '';
                    return charBlock(c, id, cls);
                }).join('');
                $('#s2-alice').innerHTML = aliceHtml;
                $('#s2-bob').innerHTML = bobHtml;
                $('#s2-alice-op').textContent = 'Apply INS("Y", id 3.5)';
                $('#s2-alice-op').className = 'op-badge active-bob';
                $('#s2-bob-op').textContent = 'Apply INS("X", id 1.5)';
                $('#s2-bob-op').className = 'op-badge active-alice';
                $('#s2-result').className = 'result-area success';
                $('#s2-result').innerHTML = '✅ CONVERGED! Both see "HXELYLO" — fractional IDs sort into the correct order automatically';
                $('#s2-narrative').innerHTML = 'Characters are simply <strong>sorted by their fractional ID</strong>. X(1.5) slots between H(1) and E(2). Y(3.5) slots between L(3) and L(4). Both replicas converge to <strong>"HXELYLO"</strong>!';
            },
        ],

        3: [
            // Step 0: Initial
            () => {
                const chars = [['H', '1'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                const html = chars.map(([c, id]) => charBlock(c, id)).join('');
                $('#s3-alice').innerHTML = html;
                $('#s3-bob').innerHTML = html;
                $('#s3-alice-op').textContent = '';
                $('#s3-bob-op').textContent = '';
                $('#s3-alice-op').className = 'op-badge';
                $('#s3-bob-op').className = 'op-badge';
                $('#s3-arrow-a').classList.remove('show');
                $('#s3-arrow-b').classList.remove('show');
                $('#s3-result').className = 'result-area';
                $('#s3-result').textContent = '';
                $('#s3-narrative').innerHTML = 'Both start with <strong>"HELLO"</strong>. What if both insert <strong>after the same character</strong>?';
            },
            // Step 1: Thomas inserts T after H(1) → T gets 1.5
            () => {
                const chars = [['H', '1'], ['T', '1.5'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                $('#s3-alice').innerHTML = chars.map(([c, id], i) => charBlock(c, id, i === 1 ? 'new-alice' : '')).join('');
                $('#s3-alice-op').textContent = 'INS("T", after H₁) → id: 1.5';
                $('#s3-alice-op').className = 'op-badge active-alice';
                $('#s3-narrative').innerHTML = 'Thomas inserts <strong>"T"</strong> after <strong>H₁</strong>. It gets id <strong>1.5</strong>.';
            },
            // Step 2: Arthur also inserts A after H(1) → A also wants 1.5!
            () => {
                const chars = [['H', '1'], ['A', '1.5'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                $('#s3-bob').innerHTML = chars.map(([c, id], i) => charBlock(c, id, i === 1 ? 'new-bob' : '')).join('');
                $('#s3-bob-op').textContent = 'INS("A", after H₁) → id: 1.5';
                $('#s3-bob-op').className = 'op-badge active-bob';
                $('#s3-narrative').innerHTML = 'Arthur <em>also</em> inserts <strong>"A"</strong> after <strong>H₁</strong>. Both chars compute id <strong>1.5</strong> — same position!';
            },
            // Step 3: Ops in flight
            () => {
                $('#s3-arrow-a').classList.add('show');
                $('#s3-arrow-b').classList.add('show');
                $('#s3-narrative').innerHTML = 'Operations are exchanged. Both have fractional id <strong>1.5</strong> — we need a <strong>tie-breaking rule</strong>.';
            },
            // Step 4: Tie-breaking — Thomas's timestamp is earlier
            () => {
                // Rule: same fractional ID → earlier timestamp first → Thomas (t=1001) < Arthur (t=1002)
                const chars = [['H', '1'], ['T', '1.5 t:1001'], ['A', '1.5 t:1002'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                const html = chars.map(([c, id]) => {
                    let cls = id === '1.5 t:1001' ? 'new-alice' : id === '1.5 t:1002' ? 'new-bob' : '';
                    return charBlock(c, id, cls);
                }).join('');
                $('#s3-alice').innerHTML = html;
                $('#s3-bob').innerHTML = html;
                $('#s3-alice-op').textContent = 'Tie-break: t:1001 < t:1002 → T first';
                $('#s3-alice-op').className = 'op-badge active-alice';
                $('#s3-bob-op').textContent = 'Tie-break: t:1001 < t:1002 → T first';
                $('#s3-bob-op').className = 'op-badge active-bob';
                $('#s3-result').className = 'result-area success';
                $('#s3-result').innerHTML = '🤝 CONVERGED! Same fractional ID → tie-break by timestamp (t:1001 < t:1002) → "HTAELLO"';
                $('#s3-narrative').innerHTML = 'When two chars share the same fractional position, we <strong>tie-break by timestamp</strong>. Thomas\'s insert (t:1001) was earlier than Arthur\'s (t:1002), so <strong>T</strong> comes before <strong>A</strong>. Every replica reaches <strong>"HTAELLO"</strong>!';
            },
        ],

        4: [
            // Step 0: Initial
            // H=1, E=2, L=3, L=4, O=5
            () => {
                const chars = [['H', '1'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                const html = chars.map(([c, id]) => charBlock(c, id)).join('');
                $('#s4-alice').innerHTML = html;
                $('#s4-bob').innerHTML = html;
                $('#s4-alice-op').textContent = '';
                $('#s4-bob-op').textContent = '';
                $('#s4-alice-op').className = 'op-badge';
                $('#s4-bob-op').className = 'op-badge';
                $('#s4-arrow-a').classList.remove('show');
                $('#s4-arrow-b').classList.remove('show');
                $('#s4-result').className = 'result-area';
                $('#s4-result').textContent = '';
                hide($('#s4-tombstone'));
                $('#s4-narrative').innerHTML = 'What if Thomas inserts a character <strong>after L₃</strong>, but Arthur <strong>deletes L₃</strong> at the same time?';
            },
            // Step 1: Thomas inserts Z after L(3) → Z gets id 3.5
            () => {
                const chars = [['H', '1'], ['E', '2'], ['L', '3'], ['Z', '3.5'], ['L', '4'], ['O', '5']];
                $('#s4-alice').innerHTML = chars.map(([c, id], i) => charBlock(c, id, i === 3 ? 'new-alice' : '')).join('');
                $('#s4-alice-op').textContent = 'INS("Z", after L₃) → id: 3.5';
                $('#s4-alice-op').className = 'op-badge active-alice';
                $('#s4-narrative').innerHTML = 'Thomas inserts <strong>"Z"</strong> after <strong>L₃</strong>. It gets fractional id <strong>3.5</strong>.';
            },
            // Step 2: Arthur deletes L(3)
            () => {
                const chars = [['H', '1'], ['E', '2'], ['L', '3'], ['L', '4'], ['O', '5']];
                $('#s4-bob').innerHTML = chars.map(([c, id]) => charBlock(c, id, id === '3' ? 'tombstone' : '')).join('');
                $('#s4-bob-op').textContent = 'DEL(L₃) — marked as tombstone';
                $('#s4-bob-op').className = 'op-badge active-bob';
                $('#s4-narrative').innerHTML = 'Arthur deletes <strong>L₃</strong> — but instead of removing it, it\'s marked as a <strong>tombstone</strong> 🪦. It stays in the data structure.';
            },
            // Step 3: Ops in flight
            () => {
                $('#s4-arrow-a').classList.add('show');
                $('#s4-arrow-b').classList.add('show');
                $('#s4-narrative').innerHTML = 'Operations cross. Thomas\'s insert references <strong>L₃</strong> as an anchor — if L₃ were truly deleted, the insert wouldn\'t know where to go!';
            },
            // Step 4: Convergence with tombstone
            () => {
                // Internal: H(1) E(2) [L(3) tombstone] Z(3.5) L(4) O(5)
                // Rendered: H E Z L O → "HEZLO"
                const internalChars = [['H', '1', ''], ['E', '2', ''], ['L', '3', 'tombstone'], ['Z', '3.5', 'new-alice'], ['L', '4', ''], ['O', '5', '']];
                const html = internalChars.map(([c, id, cls]) => charBlock(c, id, cls)).join('');
                $('#s4-alice').innerHTML = html;
                $('#s4-bob').innerHTML = html;
                $('#s4-alice-op').textContent = 'Apply DEL(L₃) → tombstone';
                $('#s4-alice-op').className = 'op-badge active-bob';
                $('#s4-bob-op').textContent = 'Apply INS("Z", id 3.5) → slots in by position!';
                $('#s4-bob-op').className = 'op-badge active-alice';

                show($('#s4-tombstone'));
                $('#s4-internal').innerHTML = internalChars.map(([c, id, cls]) => charBlock(c, id, cls)).join('');
                $('#s4-rendered').innerHTML = internalChars.filter(([, , cls]) => cls !== 'tombstone').map(([c, id, cls]) => charBlock(c, id, cls)).join('');

                $('#s4-result').className = 'result-area success';
                $('#s4-result').innerHTML = '✅ CONVERGED! Tombstone L₃ remains in the structure. Rendered text: "HEZLO"';
                $('#s4-narrative').innerHTML = 'Because <strong>L₃</strong> still exists as a tombstone, Z(3.5) knows to slot in after it by fractional sort order. The tombstone is <strong>hidden from the user</strong> but preserved in the data structure. This is why CRDTs have <strong>ever-increasing metadata</strong>.';
            },
        ],

        5: [
            // Single step — summary is static
            () => { },
        ],
    };

    // --- Navigation Logic ---
    function getMaxStep() {
        return (scenes[currentScene]?.length || 1) - 1;
    }

    function updateUI() {
        for (let i = 1; i <= totalScenes; i++) {
            const el = $(`#scene${i}`);
            if (i === currentScene) show(el); else hide(el);
        }
        $('#progressFill').style.width = `${(currentScene / totalScenes) * 100}%`;
        $('#sceneIndicator').textContent = `Scene ${currentScene} / ${totalScenes}`;
        $('#prevBtn').disabled = (currentScene === 1 && currentStep === 0);
        $('#nextSceneBtn').disabled = (currentScene === totalScenes);
        $('#nextStepBtn').disabled = (currentScene === totalScenes && currentStep >= getMaxStep());
        if (currentStep >= getMaxStep()) {
            $('#nextStepBtn').textContent = currentScene < totalScenes ? 'Next Scene ⏭' : 'Done ✓';
        } else {
            $('#nextStepBtn').textContent = 'Next Step →';
        }
    }

    function runStep() {
        const stepFn = scenes[currentScene]?.[currentStep];
        if (stepFn) stepFn();
        updateUI();
    }

    $('#nextStepBtn').addEventListener('click', () => {
        if (currentStep < getMaxStep()) {
            currentStep++;
            runStep();
        } else if (currentScene < totalScenes) {
            currentScene++;
            currentStep = 0;
            runStep();
        }
    });

    $('#prevBtn').addEventListener('click', () => {
        if (currentStep > 0) {
            currentStep--;
            for (let i = 0; i <= currentStep; i++) {
                scenes[currentScene]?.[i]?.();
            }
            updateUI();
        } else if (currentScene > 1) {
            currentScene--;
            currentStep = getMaxStep();
            for (let i = 0; i <= currentStep; i++) {
                scenes[currentScene]?.[i]?.();
            }
            updateUI();
        }
    });

    $('#nextSceneBtn').addEventListener('click', () => {
        if (currentScene < totalScenes) {
            currentScene++;
            currentStep = 0;
            runStep();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ') {
            e.preventDefault();
            $('#nextStepBtn').click();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            $('#prevBtn').click();
        }
    });

    runStep();
})();
