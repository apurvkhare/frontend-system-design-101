/**
 * Rich Text Editor Demo Suite
 * Interactive demonstrations for frontend system design session
 */

// ========================================
// Navigation
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCanvasDemo();
    initFakeCursorDemo();
    initFormatEditorDemo();
    initTextNodeDemo();
    initSelectionInspector();
    initStateModelDemo();
    initUpdateLoopDemo();
    initNodeStructuresDemo();
});

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.demo-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const demoId = item.dataset.demo;

            // Update nav active state
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Update section visibility
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(demoId).classList.add('active');
        });
    });
}

// ========================================
// Demo 1: Canvas Demo
// ========================================

function initCanvasDemo() {
    const canvas = document.getElementById('canvas-demo');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Set canvas size for retina
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    // Draw text
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Inter, sans-serif';
    ctx.fillText('Hello World', 20, 35);

    // Draw "bold" text manually
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText('(This is rendered text)', 20, 60);

    // Add a blinking cursor animation
    let cursorVisible = true;
    const cursorX = 180;
    const cursorY = 25;

    setInterval(() => {
        // Clear cursor area
        ctx.fillStyle = '#242424';
        ctx.fillRect(cursorX, cursorY, 2, 20);

        if (cursorVisible) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cursorX, cursorY, 2, 20);
        }
        cursorVisible = !cursorVisible;
    }, 530);
}

// ========================================
// Demo 1: Fake Cursor Demo  
// ========================================

function initFakeCursorDemo() {
    const demo = document.getElementById('fake-cursor-demo');
    if (!demo) return;

    const cursor = demo.querySelector('.fake-cursor');
    const words = demo.querySelectorAll('.word');

    words.forEach(word => {
        word.addEventListener('click', (e) => {
            // Move cursor after clicked word
            word.after(cursor);

            // Visual feedback
            cursor.style.animation = 'none';
            cursor.offsetHeight; // Trigger reflow
            cursor.style.animation = 'fakeBlink 1s step-end infinite';
        });
    });

    // Show complexity note on hover
    demo.addEventListener('mouseenter', () => {
        const note = document.createElement('div');
        note.className = 'cursor-complexity-note';
        note.innerHTML = '💡 Real implementation needs: text measurement, line wrapping, font metrics, click position calculation...';
        note.id = 'cursor-note';

        if (!demo.parentElement.querySelector('#cursor-note')) {
            demo.parentElement.appendChild(note);
        }
    });
}

// ========================================
// Demo 2: Format Editor with Live DOM Output
// ========================================

function initFormatEditorDemo() {
    const formatEditor = document.getElementById('format-editor');
    const domOutput = document.getElementById('dom-output');

    if (!formatEditor || !domOutput) return;

    function updateDOMOutput() {
        const html = formatEditor.innerHTML;
        const formatted = formatHTML(html);
        domOutput.innerHTML = `<code>${escapeHTML(formatted)}</code>`;

        // Add highlight animation
        domOutput.classList.add('changed');
        setTimeout(() => domOutput.classList.remove('changed'), 300);
    }

    // Listen for any changes
    formatEditor.addEventListener('input', updateDOMOutput);

    // Also listen for formatting commands
    formatEditor.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
            setTimeout(updateDOMOutput, 10);
        }
    });

    // Initial update
    updateDOMOutput();
}

function formatHTML(html) {
    // Simple HTML formatter for display
    let formatted = html;

    // Add newlines after certain tags
    formatted = formatted.replace(/(<\/?(p|div|h[1-6]|blockquote)[^>]*>)/gi, '\n$1\n');
    formatted = formatted.replace(/(<br\s*\/?>)/gi, '$1\n');

    // Trim extra whitespace
    formatted = formatted.split('\n').filter(line => line.trim()).join('\n');

    return `<div contenteditable="true">\n  ${formatted}\n</div>`;
}

function escapeHTML(html) {
    return html
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ========================================
// Demo 2: Text Node Quiz
// ========================================

function initTextNodeDemo() {
    const revealBtn = document.getElementById('reveal-nodes');
    const answer = document.getElementById('nodes-answer');

    if (!revealBtn || !answer) return;

    revealBtn.addEventListener('click', () => {
        answer.classList.toggle('hidden');
        revealBtn.textContent = answer.classList.contains('hidden')
            ? 'Reveal Answer'
            : 'Hide Answer';
    });
}

// ========================================
// Demo 3: Selection Inspector
// ========================================

function initSelectionInspector() {
    const editor = document.getElementById('selection-editor');
    if (!editor) return;

    const elements = {
        type: document.getElementById('sel-type'),
        anchorNode: document.getElementById('sel-anchor-node'),
        anchorOffset: document.getElementById('sel-anchor-offset'),
        focusNode: document.getElementById('sel-focus-node'),
        focusOffset: document.getElementById('sel-focus-offset'),
        backwards: document.getElementById('sel-backwards')
    };

    function getNodeDescription(node) {
        if (!node) return 'null';

        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent;
            const preview = text.length > 20 ? text.substring(0, 20) + '...' : text;
            return `Text: "${preview}"`;
        }

        if (node.nodeType === Node.ELEMENT_NODE) {
            const tag = node.tagName.toLowerCase();
            return `<${tag}>`;
        }

        return node.nodeName;
    }

    function isSelectionBackwards(selection) {
        if (!selection.anchorNode || !selection.focusNode) return false;

        const position = selection.anchorNode.compareDocumentPosition(selection.focusNode);

        if (position === 0) {
            // Same node
            return selection.anchorOffset > selection.focusOffset;
        }

        // DOCUMENT_POSITION_PRECEDING = 2
        return (position & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
    }

    function updateSelectionState() {
        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            updateElement(elements.type, '"None"');
            updateElement(elements.anchorNode, 'null');
            updateElement(elements.anchorOffset, '0');
            updateElement(elements.focusNode, 'null');
            updateElement(elements.focusOffset, '0');
            updateElement(elements.backwards, 'false');
            return;
        }

        const type = selection.isCollapsed ? '"Caret"' : '"Range"';
        const isBackwards = isSelectionBackwards(selection);

        updateElement(elements.type, type);
        updateElement(elements.anchorNode, getNodeDescription(selection.anchorNode));
        updateElement(elements.anchorOffset, selection.anchorOffset.toString());
        updateElement(elements.focusNode, getNodeDescription(selection.focusNode));
        updateElement(elements.focusOffset, selection.focusOffset.toString());
        updateElement(elements.backwards, isBackwards.toString());
    }

    function updateElement(el, value) {
        if (!el) return;
        if (el.textContent !== value) {
            el.textContent = value;
            el.classList.add('changed');
            setTimeout(() => el.classList.remove('changed'), 300);
        }
    }

    // Listen for selection changes
    document.addEventListener('selectionchange', () => {
        // Only update if we're focused in the selection editor
        const selection = window.getSelection();
        if (selection && selection.anchorNode) {
            const isInEditor = editor.contains(selection.anchorNode);
            if (isInEditor) {
                updateSelectionState();
            }
        }
    });

    // Demo buttons
    const backwardsBtn = document.getElementById('select-backwards');
    const crossNodeBtn = document.getElementById('select-cross-node');

    if (backwardsBtn) {
        backwardsBtn.addEventListener('click', () => {
            // Programmatically create a backwards selection
            const range = document.createRange();
            const textNodes = getTextNodes(editor);

            if (textNodes.length >= 2) {
                const selection = window.getSelection();
                selection.removeAllRanges();

                // Create selection from end to start
                range.setStart(textNodes[1], 5);
                range.setEnd(textNodes[1], 5);
                selection.addRange(range);

                // Extend backwards
                selection.extend(textNodes[0], 4);

                updateSelectionState();
                editor.focus();
            }
        });
    }

    if (crossNodeBtn) {
        crossNodeBtn.addEventListener('click', () => {
            const range = document.createRange();
            const firstP = editor.querySelector('p');
            const secondP = editor.querySelectorAll('p')[1];

            if (firstP && secondP) {
                const selection = window.getSelection();
                selection.removeAllRanges();

                // Select across paragraphs
                const startNode = firstP.querySelector('strong') || firstP.firstChild;
                const endNode = secondP.querySelector('em') || secondP.firstChild;

                if (startNode && endNode) {
                    range.setStart(startNode.firstChild || startNode, 0);
                    range.setEnd(endNode.firstChild || endNode, 4);
                    selection.addRange(range);
                }

                updateSelectionState();
                editor.focus();
            }
        });
    }

    function getTextNodes(element) {
        const textNodes = [];
        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        let node;
        while (node = walker.nextNode()) {
            if (node.textContent.trim()) {
                textNodes.push(node);
            }
        }
        return textNodes;
    }
}

// ========================================
// Demo 4: State Model Demo
// ========================================

function initStateModelDemo() {
    const editor = document.getElementById('state-editor');
    const stateJson = document.getElementById('state-json');
    const btnBold = document.getElementById('btn-bold');
    const btnItalic = document.getElementById('btn-italic');
    const btnUnderline = document.getElementById('btn-underline');

    if (!editor || !stateJson) return;

    function parseContentToState(element) {
        const state = {
            type: 'root',
            children: []
        };

        const paragraph = {
            type: 'paragraph',
            children: []
        };

        function processNode(node) {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent;
                if (text) {
                    return { type: 'text', text: text, format: [] };
                }
                return null;
            }

            if (node.nodeType === Node.ELEMENT_NODE) {
                const format = [];
                let current = node;

                // Traverse up to collect formats
                while (current && current !== editor) {
                    const tag = current.tagName?.toLowerCase();
                    if (tag === 'strong' || tag === 'b') format.push('bold');
                    if (tag === 'em' || tag === 'i') format.push('italic');
                    if (tag === 'u') format.push('underline');
                    current = current.parentElement;
                }

                // Process children
                const children = [];
                node.childNodes.forEach(child => {
                    if (child.nodeType === Node.TEXT_NODE && child.textContent) {
                        children.push({
                            type: 'text',
                            text: child.textContent,
                            format: format.length ? format : []
                        });
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                        const processed = processNode(child);
                        if (processed) children.push(processed);
                    }
                });

                return children.length === 1 ? children[0] : children;
            }

            return null;
        }

        // Process all child nodes
        editor.childNodes.forEach(child => {
            const result = processNode(child);
            if (result) {
                if (Array.isArray(result)) {
                    paragraph.children.push(...result);
                } else {
                    paragraph.children.push(result);
                }
            }
        });

        // If paragraph has no children, add the text directly
        if (paragraph.children.length === 0) {
            paragraph.children.push({
                type: 'text',
                text: editor.textContent || '',
                format: []
            });
        }

        state.children.push(paragraph);
        return state;
    }

    function updateStateDisplay() {
        const state = parseContentToState(editor);
        const json = JSON.stringify(state, null, 2);
        stateJson.innerHTML = `<code>${syntaxHighlight(json)}</code>`;

        stateJson.classList.add('changed');
        setTimeout(() => stateJson.classList.remove('changed'), 300);
    }

    function syntaxHighlight(json) {
        return json
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"([^"]+)":/g, '<span style="color: #a855f7">"$1"</span>:')
            .replace(/: "([^"]*)"/g, ': <span style="color: #22c55e">"$1"</span>')
            .replace(/: (\d+)/g, ': <span style="color: #f97316">$1</span>')
            .replace(/: (true|false)/g, ': <span style="color: #3b82f6">$1</span>')
            .replace(/\[\]/g, '<span style="color: #666">[]</span>');
    }

    // Listen for changes
    editor.addEventListener('input', updateStateDisplay);
    editor.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey)) {
            setTimeout(updateStateDisplay, 10);
        }
    });

    // Toolbar buttons
    if (btnBold) {
        btnBold.addEventListener('click', () => {
            document.execCommand('bold', false, null);
            btnBold.classList.toggle('active');
            updateStateDisplay();
        });
    }

    if (btnItalic) {
        btnItalic.addEventListener('click', () => {
            document.execCommand('italic', false, null);
            btnItalic.classList.toggle('active');
            updateStateDisplay();
        });
    }

    if (btnUnderline) {
        btnUnderline.addEventListener('click', () => {
            document.execCommand('underline', false, null);
            btnUnderline.classList.toggle('active');
            updateStateDisplay();
        });
    }

    // Initial update
    updateStateDisplay();
}

// ========================================
// Utility: Add animation class temporarily
// ========================================

function animateElement(element, className, duration = 300) {
    element.classList.add(className);
    setTimeout(() => element.classList.remove(className), duration);
}

// ========================================
// Demo 5: Update Loop Animation
// ========================================

function initUpdateLoopDemo() {
    const startBtn = document.getElementById('start-update-animation');
    const resetBtn = document.getElementById('reset-update-animation');
    const speedSlider = document.getElementById('animation-speed');

    if (!startBtn || !resetBtn) return;

    const steps = document.querySelectorAll('.update-step');
    const arrows = document.querySelectorAll('.flow-arrow');

    let animationRunning = false;
    let animationTimeout = null;

    function getDelay() {
        const speed = speedSlider ? speedSlider.value : 3;
        // Speed 1 = slow (1500ms), Speed 5 = fast (400ms)
        return 2000 - (speed * 300);
    }

    function resetAnimation() {
        animationRunning = false;
        if (animationTimeout) {
            clearTimeout(animationTimeout);
            animationTimeout = null;
        }

        steps.forEach(step => {
            step.classList.remove('active', 'completed');
        });
        arrows.forEach(arrow => {
            arrow.classList.remove('active');
        });

        startBtn.textContent = '▶ Start Animation';
        startBtn.disabled = false;
    }

    async function runAnimation() {
        if (animationRunning) return;

        animationRunning = true;
        startBtn.textContent = '⏸ Running...';
        startBtn.disabled = true;

        resetAnimation();
        animationRunning = true;
        startBtn.textContent = '⏸ Running...';
        startBtn.disabled = true;

        const delay = getDelay();

        // Animate through all 6 steps
        for (let i = 1; i <= 6; i++) {
            if (!animationRunning) break;

            // Activate current step
            const step = document.querySelector(`.update-step[data-step="${i}"]`);
            if (step) {
                step.classList.add('active');
            }

            await sleep(delay);
            if (!animationRunning) break;

            // Mark as completed and activate arrow
            if (step) {
                step.classList.remove('active');
                step.classList.add('completed');
            }

            const arrow = document.querySelector(`.flow-arrow[data-step="${i}"]`);
            if (arrow) {
                arrow.classList.add('active');
            }

            await sleep(delay / 3);
        }

        // Final step stays active
        const lastStep = document.querySelector('.update-step[data-step="6"]');
        if (lastStep) {
            lastStep.classList.remove('completed');
            lastStep.classList.add('active');
        }

        await sleep(delay);

        startBtn.textContent = '▶ Play Again';
        startBtn.disabled = false;
        animationRunning = false;
    }

    function sleep(ms) {
        return new Promise(resolve => {
            animationTimeout = setTimeout(resolve, ms);
        });
    }

    startBtn.addEventListener('click', runAnimation);
    resetBtn.addEventListener('click', resetAnimation);
}

// ========================================
// Demo 6: Node Structures
// ========================================

function initNodeStructuresDemo() {
    const arrayBtn = document.getElementById('array-insert-btn');
    const linkedBtn = document.getElementById('linked-insert-btn');

    if (!arrayBtn || !linkedBtn) return;

    let arrayNodeCount = 0;
    let linkedNodeCount = 0;

    // Array insert animation - demonstrates O(n) splice in middle
    arrayBtn.addEventListener('click', async () => {
        arrayBtn.disabled = true;
        const steps = document.querySelectorAll('#array-steps .op-step');
        const nodeMap = document.querySelector('#array-diagram .node-map');

        // Reset steps
        steps.forEach(s => s.classList.remove('active', 'completed'));

        // Remove any previously inserted nodes
        const existingNew = nodeMap.querySelectorAll('.new-inserted');
        existingNew.forEach(n => n.remove());

        arrayNodeCount++;
        const newKey = `new${arrayNodeCount}`;

        // Step 1: Create new node in Map (this is O(1))
        steps[0].classList.add('active');
        await sleep(600);

        // Insert new node entry in the diagram
        const newEntry = document.createElement('div');
        newEntry.className = 'map-entry new-inserted new-entry';
        newEntry.innerHTML = `
            <span class="key">"${newKey}"</span>
            <span class="arrow">→</span>
            <div class="node-box text" style="border-color: var(--accent-orange); background: rgba(249, 115, 22, 0.2);">
                <span class="node-type" style="color: var(--accent-orange);">TextNode (NEW!)</span>
                <span class="text-content">" inserted"</span>
            </div>
        `;
        nodeMap.appendChild(newEntry);

        steps[0].classList.remove('active');
        steps[0].classList.add('completed');
        await sleep(400);

        // Step 2: Splice into MIDDLE of children array - this causes shift!
        steps[1].classList.add('active');
        const p1Entry = nodeMap.querySelector('[data-key="p1"] .children-arr');
        const originalText = p1Entry.textContent;

        // Show the array BEFORE
        p1Entry.style.transition = 'all 0.3s';
        p1Entry.innerHTML = `<span style="color:var(--text-secondary)">children: ["t1",</span> <span style="color:var(--accent-orange);font-weight:bold">"${newKey}"</span><span style="color:var(--text-secondary)">, "b1", "t2"]</span>`;
        await sleep(800);
        steps[1].classList.remove('active');
        steps[1].classList.add('completed');

        // Step 3: THE BAD PART - Show indices shifting!
        steps[2].classList.add('active');

        // Create overlay showing index shift
        const shiftOverlay = document.createElement('div');
        shiftOverlay.className = 'new-inserted';
        shiftOverlay.style.cssText = `
            background: rgba(239, 68, 68, 0.15);
            border: 1px dashed var(--accent-red);
            border-radius: 4px;
            padding: 8px;
            margin-top: 8px;
            font-size: 0.75rem;
            font-family: 'JetBrains Mono', monospace;
        `;
        shiftOverlay.innerHTML = `
            <div style="color: var(--accent-red); font-weight: 600; margin-bottom: 4px;">⚠️ Array indices must shift!</div>
            <div style="color: var(--text-secondary)">
                <span style="text-decoration: line-through">b1 @ index 1</span> → <span style="color: var(--accent-red)">b1 @ index 2</span><br>
                <span style="text-decoration: line-through">t2 @ index 2</span> → <span style="color: var(--accent-red)">t2 @ index 3</span>
            </div>
        `;
        p1Entry.parentElement.appendChild(shiftOverlay);

        // Highlight b1 and t2 entries to show they're affected
        const b1Entry = nodeMap.querySelector('[data-key="b1"]');
        const t2Entry = nodeMap.querySelector('[data-key="t2"]');
        if (b1Entry) {
            b1Entry.style.transition = 'all 0.3s';
            b1Entry.style.outline = '2px solid var(--accent-red)';
            b1Entry.style.outlineOffset = '2px';
        }
        await sleep(300);
        if (t2Entry) {
            t2Entry.style.transition = 'all 0.3s';
            t2Entry.style.outline = '2px solid var(--accent-red)';
            t2Entry.style.outlineOffset = '2px';
        }

        await sleep(1500);

        // Reset after a moment
        setTimeout(() => {
            p1Entry.textContent = originalText;
            p1Entry.style.color = '';
            newEntry.remove();
            shiftOverlay.remove();
            if (b1Entry) b1Entry.style.outline = '';
            if (t2Entry) t2Entry.style.outline = '';
            steps.forEach(s => s.classList.remove('active', 'completed'));
        }, 3000);

        arrayBtn.disabled = false;
    });

    // Linked list insert animation - adds new node between t1 and b1
    linkedBtn.addEventListener('click', async () => {
        linkedBtn.disabled = true;
        const steps = document.querySelectorAll('#linked-steps .op-step');
        const childrenRow = document.querySelector('#linked-diagram .children-row');
        const t1 = document.querySelector('#linked-diagram [data-key="t1"]');
        const b1 = document.querySelector('#linked-diagram [data-key="b1"]');
        const firstArrow = childrenRow.querySelectorAll('.horizontal-pointer')[0];

        // Reset
        steps.forEach(s => s.classList.remove('active', 'completed'));
        document.querySelectorAll('#linked-diagram .linked-node').forEach(n => n.classList.remove('highlight'));

        // Remove any previously inserted nodes
        const existingNew = childrenRow.querySelectorAll('.new-inserted');
        existingNew.forEach(n => n.remove());

        linkedNodeCount++;

        // Step 1: Create new node in Map
        steps[0].classList.add('active');
        await sleep(600);

        // Actually insert new node into diagram (after first arrow, before b1)
        const newNode = document.createElement('div');
        newNode.className = 'linked-node text new-inserted new-node';
        newNode.style.cssText = 'border-color: var(--accent-orange); background: rgba(249, 115, 22, 0.2); color: var(--accent-orange);';
        newNode.innerHTML = `<span>NEW</span><small>"inserted"</small>`;

        const newArrow = document.createElement('div');
        newArrow.className = 'horizontal-pointer new-inserted';
        newArrow.textContent = '↔';

        // Insert after first arrow
        firstArrow.after(newNode);
        newNode.after(newArrow);

        steps[0].classList.remove('active');
        steps[0].classList.add('completed');
        await sleep(400);

        // Step 2: Update prev.next pointer (t1 → new)
        steps[1].classList.add('active');
        t1.classList.add('highlight');
        firstArrow.style.color = 'var(--accent-orange)';
        await sleep(700);
        steps[1].classList.remove('active');
        steps[1].classList.add('completed');
        t1.classList.remove('highlight');

        // Step 3: Update next.prev pointer (new ← b1)
        steps[2].classList.add('active');
        b1.classList.add('highlight');
        newArrow.style.color = 'var(--accent-orange)';
        await sleep(700);
        steps[2].classList.remove('active');
        steps[2].classList.add('completed');
        b1.classList.remove('highlight');

        // Step 4: Done! No shifting needed
        steps[3].classList.add('active');
        newNode.style.boxShadow = '0 0 15px var(--accent-green)';
        newNode.style.borderColor = 'var(--accent-green)';
        await sleep(1000);

        // Reset after a moment
        setTimeout(() => {
            newNode.remove();
            newArrow.remove();
            firstArrow.style.color = '';
            steps.forEach(s => s.classList.remove('active', 'completed'));
        }, 3000);

        linkedBtn.disabled = false;
    });

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
