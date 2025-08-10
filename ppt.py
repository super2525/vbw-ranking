from pptx import Presentation
from pptx.util import Inches

prs = Presentation()
title_slide_layout = prs.slide_layouts[0]
content_slide_layout = prs.slide_layouts[1]

def add_title_slide(title, subtitle):
    slide = prs.slides.add_slide(title_slide_layout)
    slide.shapes.title.text = title
    slide.placeholders[1].text = subtitle

def add_content_slide(title, bullet_points):
    slide = prs.slides.add_slide(content_slide_layout)
    slide.shapes.title.text = title
    content = slide.placeholders[1]
    content.text = bullet_points[0]
    for point in bullet_points[1:]:
        content.text += f"\n• {point}"

add_title_slide("JavaScript Core Concepts", "Execution Context, this, Event Loop, Scoping, and More")

add_content_slide("Execution Context & Call Stack", [
    "Each function call creates a new Execution Context",
    "Call Stack tracks function calls",
    "Global → Function → Nested Function",
    "Stack unwinds after each return"
])

add_content_slide("Event Loop & Async Model", [
    "Call Stack: Active execution",
    "Web APIs: setTimeout, fetch",
    "Callback Queue (Macrotasks)",
    "Microtask Queue: Promises, MutationObserver",
    "Event Loop moves tasks to Call Stack"
])

add_content_slide("Understanding 'this'", [
    "Depends on how function is called",
    "Object method → this = object",
    "Arrow function → inherits from parent scope",
    "Loose function → this = global (non-strict mode)"
])

add_content_slide("Arrow Function vs Regular Function", [
    "Arrow function: No own this/context",
    "Perfect for callbacks",
    "Regular function: this depends on call-site"
])

add_content_slide("Scope, Hoisting & TDZ", [
    "var: Hoisted & initialized as undefined",
    "let/const: Hoisted but in TDZ until declared",
    "Block scope: let/const scoped inside {}"
])

add_content_slide("Common Mistakes & Bugs", [
    "Closure in loop (var vs let)",
    "this undefined in callbacks",
    "setTimeout inside loop → always same value",
    "Fix: use let or IIFE"
])

add_content_slide("Diagram Tools & Resources", [
    "draw.io (diagrams.net)",
    "excalidraw.com (hand-drawn style)",
    "Mermaid.js (in Markdown/VS Code)",
    "PowerPoint / Keynote for basic diagrams"
])

prs.save("JavaScript_Core_Concepts_Presentation.pptx")
