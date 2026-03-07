// ——— OT Animation Engine ———

(function () {
    'use strict';

    const $ = (sel) => document.querySelector(sel);
    const show = (el) => { if (el) el.style.display = ''; };
    const hide = (el) => { if (el) el.style.display = 'none'; };

    function charBlock(ch, idx, cls = '') {
        return `<div class="char-block ${cls}"><span class="ch">${ch}</span><span class="idx">${idx}</span></div>`;
    }
    function indexedChars(str, startIdx = 0, clsFn = null) {
        return str.split('').map((c, i) => {
            const cls = clsFn ? clsFn(c, i) : '';
            return charBlock(c, startIdx + i, cls);
        }).join('');
    }

    let currentScene = 1;
    let currentStep = 0;
    const totalScenes = 5;

    // ——— SCENE DEFINITIONS ———

    const scenes = {
        1: [
            // Step 0: Initial — ABCDE
            () => {
                $('#s1-thomas').innerHTML = indexedChars('ABCDE');
                $('#s1-arthur').innerHTML = indexedChars('ABCDE');
                $('#s1-thomas-op').textContent = '';
                $('#s1-arthur-op').textContent = '';
                $('#s1-thomas-op').className = 'op-badge';
                $('#s1-arthur-op').className = 'op-badge';
                $('#s1-arrow-t').classList.remove('show');
                $('#s1-arrow-a').classList.remove('show');
                $('#s1-result').className = 'result-area';
                $('#s1-result').textContent = '';
                $('#s1-narrative').innerHTML = 'Both Thomas and Arthur see <strong>"ABCDE"</strong>. Both want to delete a character.';
            },
            // Step 1: Thomas deletes @3 (D)
            () => {
                $('#s1-thomas').innerHTML = indexedChars('ABCDE', 0, (c, i) => i === 3 ? 'highlight-del' : '');
                $('#s1-thomas-op').textContent = 'DEL @3 (delete "D")';
                $('#s1-thomas-op').className = 'op-badge active-thomas';
                $('#s1-narrative').innerHTML = 'Thomas deletes the character at <strong>index 3</strong> ("D"). His local doc becomes <strong>"ABCE"</strong>.';
                setTimeout(() => {
                    $('#s1-thomas').innerHTML = indexedChars('ABCE');
                }, 600);
            },
            // Step 2: Arthur deletes @1 (B)
            () => {
                $('#s1-arthur').innerHTML = indexedChars('ABCDE', 0, (c, i) => i === 1 ? 'highlight-del' : '');
                $('#s1-arthur-op').textContent = 'DEL @1 (delete "B")';
                $('#s1-arthur-op').className = 'op-badge active-arthur';
                $('#s1-narrative').innerHTML = 'Arthur deletes the character at <strong>index 1</strong> ("B"). His local doc becomes <strong>"ACDE"</strong>.';
                setTimeout(() => {
                    $('#s1-arthur').innerHTML = indexedChars('ACDE');
                }, 600);
            },
            // Step 3: Ops in flight
            () => {
                $('#s1-arrow-t').classList.add('show');
                $('#s1-arrow-a').classList.add('show');
                $('#s1-narrative').innerHTML = 'Both operations are sent over the network. Thomas\'s <strong>DEL @3</strong> and Arthur\'s <strong>DEL @1</strong> were made against the <em>original</em> "ABCDE".';
            },
            // Step 4: Naive apply — Thomas applies Arthur's DEL @1
            () => {
                // Thomas has "ABCE", applies DEL @1 → removes "B" → "ACE" ✓ (happens to work)
                $('#s1-thomas').innerHTML = indexedChars('ACE');
                $('#s1-thomas-op').textContent = 'Apply DEL @1 → "ACE" ✓';
                $('#s1-thomas-op').className = 'op-badge active-arthur';
                $('#s1-narrative').innerHTML = 'Thomas applies Arthur\'s <strong>DEL @1</strong> to "ABCE". Index 1 is "B" → removes it → <strong>"ACE"</strong>. This happens to be correct!';
            },
            // Step 5: Naive apply — Arthur applies Thomas's DEL @3
            () => {
                // Arthur has "ACDE", applies DEL @3 → removes "E" (wrong! should remove "D")
                $('#s1-arthur').innerHTML = indexedChars('ACDE', 0, (c, i) => i === 3 ? 'highlight-del' : '');
                setTimeout(() => {
                    $('#s1-arthur').innerHTML = indexedChars('ACD');
                    $('#s1-arthur-op').textContent = 'Apply DEL @3 → "ACD" ✗ (wrong!)';
                    $('#s1-arthur-op').className = 'op-badge active-thomas';
                    $('#s1-result').className = 'result-area fail';
                    $('#s1-result').innerHTML = '❌ WRONG! Arthur deletes "E" instead of "D". Thomas has "ACE", Arthur has "ACD"';
                }, 600);
                $('#s1-narrative').innerHTML = 'Arthur applies Thomas\'s <strong>DEL @3</strong> to "ACDE". But index 3 is now <strong>"E"</strong>, not "D"! Arthur\'s earlier deletion shifted the indices.';
            },
        ],

        2: [
            // Step 0: Initial — server aware
            () => {
                $('#s2-thomas').innerHTML = indexedChars('ABCDE');
                $('#s2-arthur').innerHTML = indexedChars('ABCDE');
                $('#s2-server').innerHTML = indexedChars('ABCDE');
                $('#s2-rev').textContent = 'Rev 0';
                $('#s2-thomas-op').textContent = 'Based on: Rev 0';
                $('#s2-thomas-op').className = 'op-badge';
                $('#s2-arthur-op').textContent = 'Based on: Rev 0';
                $('#s2-arthur-op').className = 'op-badge';
                $('#s2-server-op').textContent = '';
                $('#s2-server-op').className = 'op-badge';
                $('#s2-result').className = 'result-area';
                $('#s2-result').textContent = '';
                $('#s2-narrative').innerHTML = 'All three — Thomas, Arthur, and the <strong>server</strong> — start with "ABCDE" at <strong>Rev 0</strong>.';
            },
            // Step 1: Thomas sends DEL @3 (based on Rev 0)
            () => {
                $('#s2-thomas').innerHTML = indexedChars('ABCE');
                $('#s2-thomas-op').textContent = 'DEL @3 (based on Rev 0)';
                $('#s2-thomas-op').className = 'op-badge active-thomas';
                $('#s2-narrative').innerHTML = 'Thomas deletes "D" at index 3 and sends <strong>DEL @3 (Rev 0)</strong> to the server.';
            },
            // Step 2: Server receives Thomas's op, applies it
            () => {
                $('#s2-server').innerHTML = indexedChars('ABCE');
                $('#s2-rev').textContent = 'Rev 1';
                $('#s2-server-op').textContent = 'Applied DEL @3 → Rev 1';
                $('#s2-server-op').className = 'op-badge active-server';
                $('#s2-narrative').innerHTML = 'Server applies Thomas\'s <strong>DEL @3</strong>. Document becomes <strong>"ABCE"</strong> at <strong>Rev 1</strong>.';
            },
            // Step 3: Arthur sends DEL @1 (based on Rev 0!)
            () => {
                $('#s2-arthur').innerHTML = indexedChars('ACDE');
                $('#s2-arthur-op').textContent = 'DEL @1 (based on Rev 0!)';
                $('#s2-arthur-op').className = 'op-badge active-arthur';
                $('#s2-narrative').innerHTML = 'Arthur deletes "B" at index 1. But his operation is <strong>based on Rev 0</strong> — the server is already at Rev 1!';
            },
            // Step 4: Server detects mismatch
            () => {
                $('#s2-server-op').textContent = '⚠️ Rev mismatch! Op based on Rev 0, but server is at Rev 1';
                $('#s2-server-op').className = 'op-badge active-server';
                $('#s2-result').className = 'result-area';
                $('#s2-result').innerHTML = '';
                $('#s2-narrative').innerHTML = 'The server detects that Arthur\'s op was <strong>based on Rev 0</strong>, but the server is at <strong>Rev 1</strong>. It must <strong>transform</strong> the operation!';
            },
            // Step 5: Server transforms and applies — success
            () => {
                // Arthur's DEL @1 — Thomas deleted @3, which is AFTER index 1 → no adjustment needed
                $('#s2-server').innerHTML = indexedChars('ACE');
                $('#s2-rev').textContent = 'Rev 2';
                $('#s2-server-op').textContent = 'Transform: DEL @1 (no change needed) → Rev 2';
                $('#s2-server-op').className = 'op-badge active-server';
                $('#s2-arthur').innerHTML = indexedChars('ACE');
                $('#s2-thomas').innerHTML = indexedChars('ACE');
                $('#s2-result').className = 'result-area success';
                $('#s2-result').innerHTML = '✅ CONVERGED! Server transformed the op and all replicas show "ACE"';
                $('#s2-narrative').innerHTML = 'Thomas deleted index 3, which is <strong>after</strong> Arthur\'s index 1 — no adjustment needed. Server applies <strong>DEL @1</strong> → "ACE". All replicas converge!';
            },
        ],

        3: [
            // This scene shows the case where the index DOES need adjustment
            // Thomas DEL @1 (B), Arthur DEL @3 (D) — both against Rev 0
            // Server applies Thomas first → "ACDE" (Rev 1)
            // Arthur's DEL @3 was meant to delete "D", but "D" is now at index 2!
            // Transform: DEL @3 → DEL @2 (since 1 char before index 3 was deleted)
            () => {
                $('#s3-thomas').innerHTML = indexedChars('ABCDE');
                $('#s3-arthur').innerHTML = indexedChars('ABCDE');
                $('#s3-server').innerHTML = indexedChars('ABCDE');
                $('#s3-rev').textContent = 'Rev 0';
                $('#s3-thomas-op').textContent = '';
                $('#s3-arthur-op').textContent = '';
                $('#s3-server-op').textContent = '';
                $('#s3-thomas-op').className = 'op-badge';
                $('#s3-arthur-op').className = 'op-badge';
                $('#s3-server-op').className = 'op-badge';
                hide($('#s3-rule'));
                $('#s3-result').className = 'result-area';
                $('#s3-result').textContent = '';
                $('#s3-narrative').innerHTML = 'Now let\'s see what happens when the index <strong>does need adjustment</strong>.';
            },
            // Step 1: Thomas deletes @1 (B)
            () => {
                $('#s3-thomas').innerHTML = indexedChars('ABCDE', 0, (c, i) => i === 1 ? 'highlight-del' : '');
                $('#s3-thomas-op').textContent = 'DEL @1 (delete "B") — Rev 0';
                $('#s3-thomas-op').className = 'op-badge active-thomas';
                setTimeout(() => { $('#s3-thomas').innerHTML = indexedChars('ACDE'); }, 600);
                $('#s3-narrative').innerHTML = 'Thomas deletes <strong>"B"</strong> at index 1.';
            },
            // Step 2: Arthur deletes @3 (D) — both based on Rev 0
            () => {
                $('#s3-arthur').innerHTML = indexedChars('ABCDE', 0, (c, i) => i === 3 ? 'highlight-del' : '');
                $('#s3-arthur-op').textContent = 'DEL @3 (delete "D") — Rev 0';
                $('#s3-arthur-op').className = 'op-badge active-arthur';
                setTimeout(() => { $('#s3-arthur').innerHTML = indexedChars('ABCE'); }, 600);
                $('#s3-narrative').innerHTML = 'Arthur deletes <strong>"D"</strong> at index 3. Both ops are based on <strong>Rev 0</strong>.';
            },
            // Step 3: Server applies Thomas's DEL @1
            () => {
                $('#s3-server').innerHTML = indexedChars('ACDE');
                $('#s3-rev').textContent = 'Rev 1';
                $('#s3-server-op').textContent = 'Applied DEL @1 → "ACDE" (Rev 1)';
                $('#s3-server-op').className = 'op-badge active-server';
                $('#s3-narrative').innerHTML = 'Server receives Thomas\'s DEL @1 first → applies it → <strong>"ACDE"</strong> at Rev 1.';
            },
            // Step 4: Arthur's DEL @3 arrives — index needs transform!
            () => {
                $('#s3-server-op').textContent = '⚠️ Arthur\'s DEL @3 (Rev 0) — but "D" is now at index 2!';
                $('#s3-server-op').className = 'op-badge active-server';
                // Highlight the current server doc showing indices
                $('#s3-server').innerHTML = indexedChars('ACDE', 0, (c, i) => i === 2 ? 'highlight-del' : '');
                $('#s3-narrative').innerHTML = 'Arthur meant to delete <strong>"D"</strong>. But after Thomas\'s deletion, "D" shifted from index 3 to <strong>index 2</strong>!';
            },
            // Step 5: Show the transform rule
            () => {
                show($('#s3-rule'));
                $('#s3-rule').innerHTML = '<strong>Transform Rule (DEL vs DEL):</strong><br>If incoming op\'s index > earlier deletion\'s index → <strong>subtract 1</strong><br><br>Arthur\'s index 3 > Thomas\'s index 1 → <strong>DEL @3 → DEL @2</strong>';
                $('#s3-narrative').innerHTML = 'The server applies the <strong>transform function</strong>: since Arthur\'s index (3) is greater than Thomas\'s deleted index (1), it shifts down by 1.';
            },
            // Step 6: Apply transformed op → ACE ✅
            () => {
                $('#s3-server').innerHTML = indexedChars('ACE');
                $('#s3-rev').textContent = 'Rev 2';
                $('#s3-server-op').textContent = 'Applied transformed DEL @2 → "ACE" (Rev 2)';
                $('#s3-server-op').className = 'op-badge active-server';
                $('#s3-thomas').innerHTML = indexedChars('ACE');
                $('#s3-arthur').innerHTML = indexedChars('ACE');
                $('#s3-result').className = 'result-area success';
                $('#s3-result').innerHTML = '✅ CONVERGED! Transform adjusted DEL @3 → DEL @2. Intent preserved — "D" was correctly deleted!';
                $('#s3-narrative').innerHTML = 'Server applies the transformed <strong>DEL @2</strong> → correctly removes "D" → <strong>"ACE"</strong>. Thomas\'s intent (delete "D") and Arthur\'s intent (delete "B") are both <strong>preserved</strong>!';
            },
        ],

        4: [
            // Intent preservation: Bold "BCD" + Insert "X" at index 2
            // OT expands range, CRDT doesn't
            () => {
                const base = 'ABCDE';
                const html = base.split('').map((c, i) => charBlock(c, i, '')).join('');
                $('#s4-ot-doc').innerHTML = html;
                $('#s4-crdt-doc').innerHTML = html;
                $('#s4-ot-op').textContent = '';
                $('#s4-crdt-op').textContent = '';
                $('#s4-ot-op').className = 'op-badge';
                $('#s4-crdt-op').className = 'op-badge';
                $('#s4-result').className = 'result-area';
                $('#s4-result').textContent = '';
                $('#s4-narrative').innerHTML = 'Both OT and CRDT start with <strong>"ABCDE"</strong>. Thomas will bold a region. Arthur will insert inside it.';
            },
            // Step 1: Thomas bolds "BCD" (indices 1-3)
            () => {
                const makeBold = (c, i) => (i >= 1 && i <= 3) ? 'bold-char' : '';
                const html = 'ABCDE'.split('').map((c, i) => charBlock(c, i, makeBold(c, i))).join('');
                $('#s4-ot-doc').innerHTML = html;
                $('#s4-crdt-doc').innerHTML = html;
                $('#s4-ot-op').textContent = 'Thomas: FORMAT BOLD @1-3';
                $('#s4-ot-op').className = 'op-badge active-thomas';
                $('#s4-crdt-op').textContent = 'Thomas: FORMAT BOLD @1-3';
                $('#s4-crdt-op').className = 'op-badge active-thomas';
                $('#s4-narrative').innerHTML = 'Thomas selects <strong>"BCD"</strong> (indices 1-3) and applies <strong>bold formatting</strong>.';
            },
            // Step 2: Arthur inserts "X" at index 2 (between B and C)
            () => {
                // OT: server transforms BOLD @1-3 → BOLD @1-4 (range expands)
                const otChars = [
                    charBlock('A', 0, ''),
                    charBlock('B', 1, 'bold-char'),
                    charBlock('X', 2, 'bold-char new-arthur'),
                    charBlock('C', 3, 'bold-char'),
                    charBlock('D', 4, 'bold-char'),
                    charBlock('E', 5, ''),
                ].join('');
                $('#s4-ot-doc').innerHTML = otChars;
                $('#s4-ot-op').textContent = 'Transform: BOLD @1-3 + INS @2 → BOLD @1-4';
                $('#s4-ot-op').className = 'op-badge active-server';

                // CRDT: X is inserted without bold — no transformation
                const crdtChars = [
                    charBlock('A', 0, ''),
                    charBlock('B', 1, 'bold-char'),
                    charBlock('X', 2, 'unbold-char new-arthur'),
                    charBlock('C', 3, 'bold-char'),
                    charBlock('D', 4, 'bold-char'),
                    charBlock('E', 5, ''),
                ].join('');
                $('#s4-crdt-doc').innerHTML = crdtChars;
                $('#s4-crdt-op').textContent = 'No transform — X inserted without bold';
                $('#s4-crdt-op').className = 'op-badge active-arthur';

                $('#s4-narrative').innerHTML = 'Arthur inserts <strong>"X"</strong> at index 2 (between B and C). Look at the difference!';
            },
            // Step 3: Result
            () => {
                $('#s4-result').className = 'result-area success';
                $('#s4-result').innerHTML = '🎯 OT expands the bold range to include "X" — Thomas\'s intent of "bold this region" is preserved!';
                $('#s4-narrative').innerHTML = '<strong>OT</strong> transforms the bold range from @1-3 → <strong>@1-4</strong> to include Arthur\'s "X". Thomas <em>intended</em> to bold that whole region, and the inserted char is inside it.<br><br><strong>CRDT</strong> stores formatting as per-character attributes. "X" was created without bold, so it stays unbolded — <strong>intent is lost</strong>.';
            },
        ],

        5: [
            // Summary — static
            () => { },
        ],
    };

    // ——— NAV LOGIC ———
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
            for (let i = 0; i <= currentStep; i++) { scenes[currentScene]?.[i]?.(); }
            updateUI();
        } else if (currentScene > 1) {
            currentScene--;
            currentStep = getMaxStep();
            for (let i = 0; i <= currentStep; i++) { scenes[currentScene]?.[i]?.(); }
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
        if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); $('#nextStepBtn').click(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); $('#prevBtn').click(); }
    });

    runStep();
})();
