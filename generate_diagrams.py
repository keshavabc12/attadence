
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np

def save_fig(filename):
    plt.tight_layout()
    plt.savefig(filename, dpi=300, bbox_inches='tight')
    plt.close()

def draw_v_model(filename="fig_3_1_v_model.png", simplified=False):
    fig, ax = plt.subplots(figsize=(10, 6))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 7)
    ax.axis('off')

    # Left side (descending)
    left_phases = ["Requirements", "System Design", "Architecture Design", "Module Design"] if not simplified else ["Concept", "Requirements", "High-Level Design", "Low-Level Design"]
    # Right side (ascending)
    right_phases = ["Acceptance Testing", "System Testing", "Integration Testing", "Unit Testing"]
    
    # Coding at bottom
    ax.text(5, 0.5, "Coding / Implementation", ha='center', va='center', fontsize=12, fontweight='bold', bbox=dict(boxstyle="round,pad=0.5", fc="#e0e0e0", ec="#333"))

    for i, phase in enumerate(left_phases):
        # Left boxes
        y = 6 - i * 1.5
        x = 1 + i
        rect = patches.FancyBboxPatch((x, y), 2.5, 0.8, boxstyle="round,pad=0.2", ec="black", fc="#ADD8E6")
        ax.add_patch(rect)
        ax.text(x + 1.25, y + 0.4, phase, ha='center', va='center', fontsize=10)
        
        # Draw arrow down to next
        if i < len(left_phases):
            ax.arrow(x + 1.25, y, 0.5, -0.7, head_width=0.1, head_length=0.1, fc='gray', ec='gray')

    for i, phase in enumerate(right_phases):
        # Right boxes
        y = 6 - i * 1.5
        x_r = 9 - i - 2.5
        rect = patches.FancyBboxPatch((x_r, y), 2.5, 0.8, boxstyle="round,pad=0.2", ec="black", fc="#90EE90")
        ax.add_patch(rect)
        ax.text(x_r + 1.25, y + 0.4, phase, ha='center', va='center', fontsize=10)
        
        # Draw arrow up from previous
        if i < len(right_phases):
             ax.arrow(x_r + 1.25 - 0.5, y - 0.7, 0.5, 0.7, head_width=0.1, head_length=0.1, fc='gray', ec='gray')
             
        # Horizontal verification lines
        left_x_center = 1 + i + 1.25
        right_x_center = 9 - i - 2.5 + 1.25
        # Connect corresponding levels
        ax.plot([left_x_center + 1.5, right_x_center - 1.5], [6 - i * 1.5 + 0.4, 6 - i * 1.5 + 0.4], 'k--', alpha=0.5)
        ax.text(5, 6 - i * 1.5 + 0.5, "Verify", ha='center', fontsize=8, color='gray')


    plt.title("V-Model Methodology" if not simplified else "V-Model Example", fontsize=14)
    save_fig(filename)

def draw_w_model():
    fig, ax = plt.subplots(figsize=(10, 6))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 6)
    ax.axis('off')
    
    phases = ["Requirements", "Design", "Implementation", "Unit Test", "Integration", "System Test", "Acceptance"]
    
    # Draw huge V for Dev
    x_coords = [1, 2, 3, 4, 3, 2, 1] # Simplified flow perception
    y_coords = [5, 3.5, 2, 0.5, 2, 3.5, 5]
    
    # Let's draw sequential W shape
    # Req -> Design -> Impl -> Unit -> Int -> Sys -> Acc
    # But usually W model shows testing parallel.
    # We will draw pairs
    
    for i, phase in enumerate(phases):
        x = 1 + i * 1.5
        y = 3 + (2 if i % 2 == 0 else -2)
        
        box = dict(boxstyle="round", fc="#ADD8E6" if i < 3 else "#90EE90")
        ax.text(x, y, phase, bbox=box, ha='center')
        
        if i < len(phases) - 1:
            next_x = 1 + (i+1) * 1.5
            next_y = 3 + (2 if (i+1) % 2 == 0 else -2)
            ax.annotate("", xy=(next_x, next_y), xytext=(x, y), arrowprops=dict(arrowstyle="->"))
            
    plt.title("W-Model Methodology", fontsize=14)
    save_fig("fig_3_3_w_model.png")

def draw_devops():
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.set_xlim(-2, 8)
    ax.set_ylim(-3, 3)
    ax.axis('off')
    
    t = np.linspace(0, 2*np.pi, 100)
    # Infinity loop
    x = 3 * np.cos(t) / (1 + np.sin(t)**2)
    y = 3 * np.sin(t) * np.cos(t) / (1 + np.sin(t)**2)
    
    # Shift to center
    x += 3
    
    ax.plot(x, y, linewidth=5, color='purple')
    
    labels_dev = ["Plan", "Code", "Build", "Test"]
    labels_ops = ["Release", "Deploy", "Operate", "Monitor"]
    
    # Place labels roughly on the loop
    ax.text(0.5, 1.5, "Plan", ha='center')
    ax.text(1.5, -1.5, "Code", ha='center')
    ax.text(2.5, 1.5, "Build", ha='center')
    ax.text(3, 0, "Test", ha='center', fontweight='bold', color='white', bbox=dict(fc='purple', ec='none'))
    
    ax.text(3.5, 1.5, "Release", ha='center')
    ax.text(4.5, -1.5, "Deploy", ha='center')
    ax.text(5.5, 1.5, "Operate", ha='center')
    ax.text(6, 0, "Monitor", ha='center')
    
    plt.title("DevOps Cycle", fontsize=14)
    save_fig("fig_3_4_devops.png")

def draw_onion():
    fig, ax = plt.subplots(figsize=(6, 6))
    ax.axis('equal')
    ax.axis('off')
    
    radii = [4, 3, 2, 1]
    colors = ["#f0f0f0", "#d0e0ff", "#a0c0ff", "#70a0ff"]
    labels = ["Infrastructure / UI", "Application Services", "Domain Services", "Domain Model"]
    
    for r, c, l in zip(radii, colors, labels):
        circle = plt.Circle((0, 0), r, color=c, ec='black')
        ax.add_patch(circle)
        # Label placement needs logic
        if r == 1:
            ax.text(0, 0, l, ha='center', va='center', fontweight='bold', color='white')
        else:
            ax.text(0, r - 0.5, l, ha='center', va='center', fontweight='bold')
            
    plt.title("Onion Architecture", y=0.95)
    save_fig("fig_3_5_onion.png")

def draw_sdlc():
    fig, ax = plt.subplots(figsize=(6, 6))
    ax.axis('equal')
    ax.axis('off')
    
    phases = ["Planning", "Analysis", "Design", "Implementation", "Testing", "Maintenance"]
    n = len(phases)
    
    for i, phase in enumerate(phases):
        angle = 2 * np.pi * i / n
        x = 0.8 * np.cos(angle)
        y = 0.8 * np.sin(angle)
        
        ax.text(x, y, phase, ha='center', va='center', bbox=dict(boxstyle="circle,pad=0.3", fc="#ffcc99"))
        
        # Arrows
        next_angle = 2 * np.pi * (i + 1) / n
        next_x = 0.8 * np.cos(next_angle)
        next_y = 0.8 * np.sin(next_angle)
        
        # Simplified arrows
        ax.annotate("", xy=(next_x, next_y), xytext=(x, y), arrowprops=dict(arrowstyle="->", connectionstyle="arc3,rad=0.2"))

    ax.text(0, 0, "SDLC", ha='center', va='center', fontsize=20, fontweight='bold')
    save_fig("fig_3_6_sdlc.png")

def draw_summary():
    fig, ax = plt.subplots(figsize=(10, 4))
    ax.axis('off')
    
    table_data = [
        ["Methodology", "Flexibility", "Cost", "Risk", "Use Case"],
        ["Waterfall", "Low", "Low", "High", "Defined Reqs"],
        ["Agile", "High", "Medium", "Low", "Dynamic Reqs"],
        ["V-Model", "Low", "Medium", "Medium", "High Reliability"],
        ["Spiral", "Medium", "High", "Low", "Large/Risky"]
    ]
    
    table = ax.table(cellText=table_data, loc='center', cellLoc='center', edges='closed')
    table.auto_set_font_size(False)
    table.set_fontsize(10)
    table.scale(1, 2)
    
    plt.title("Methodology Summary")
    save_fig("fig_3_7_summary.png")

def draw_more():
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.axis('off')
    
    methods = ["Scrum", "Kanban", "Lean", "XP", "Crystal", "FDD"]
    for i, m in enumerate(methods):
        x = (i % 3) * 3
        y = (i // 3) * 2
        
        ax.text(x, y, m, bbox=dict(boxstyle="darrow,pad=0.5", fc="#ff9999"), ha='center')

    plt.title("Other Methodologies")
    save_fig("fig_3_8_more_methodologies.png")

def draw_breakdown():
    fig, ax = plt.subplots(figsize=(10, 8))
    ax.axis('off')
    ax.set_ylim(0, 10)
    ax.set_xlim(0, 10)
    
    # Root
    ax.text(5, 9, "Face Recognition System", ha='center', bbox=dict(fc='white', ec='black'))
    
    # L1
    l1 = [("Frontend (React)", 2), ("Backend (Flask)", 4), ("AI (FaceNet)", 6), ("Database (MongoDB)", 8)]
    for txt, x in l1:
        ax.text(x, 7, txt, ha='center', bbox=dict(fc='#eee', ec='black'))
        ax.plot([5, x], [8.8, 7.2], 'k-')
        
    # L2 details (simplified)
    l2_front = [("UI Design", 1.5), ("Auth", 2.5)]
    for txt, x in l2_front:
        ax.text(x, 5, txt, ha='center', fontsize=8, bbox=dict(fc='#ddd', ec='gray'))
        ax.plot([2, x], [6.8, 5.2], 'k-')
        
    l2_back = [("API", 3.5), ("Logic", 4.5)]
    for txt, x in l2_back:
        ax.text(x, 5, txt, ha='center', fontsize=8, bbox=dict(fc='#ddd', ec='gray'))
        ax.plot([4, x], [6.8, 5.2], 'k-')
        
    l2_ai = [("Training", 5.5), ("Recognition", 6.5)]
    for txt, x in l2_ai:
        ax.text(x, 5, txt, ha='center', fontsize=8, bbox=dict(fc='#ddd', ec='gray'))
        ax.plot([6, x], [6.8, 5.2], 'k-')

    plt.title("Project Breakdown Structure")
    save_fig("fig_3_9_breakdown.png")

if __name__ == "__main__":
    draw_v_model("fig_3_1_v_model.png")
    draw_v_model("fig_3_2_v_model_example.png", simplified=True)
    draw_w_model()
    draw_devops()
    draw_onion()
    draw_sdlc()
    draw_summary()
    draw_more()
    draw_breakdown()
    print("All figures generated.")
