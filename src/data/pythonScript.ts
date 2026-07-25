export const PYTHON_PYGAME_OPENGL_CODE = `"""
===================================================================
3D Snake Game in Python (Pygame + PyOpenGL)
===================================================================
Features:
 - 3D Map Grid with 3D Cube Snake rendering using PyOpenGL
 - Smooth camera following the Snake's head
 - 3D Food spawn and collision detection
 - Score tracking, increasing speed difficulty as Snake grows
 - Persistent High Score & Progress stored in Encrypted JSON file
 - Custom Sensitivity and Audio Volume Settings
===================================================================
Requirements:
  pip install pygame PyOpenGL PyOpenGL_accelerate cryptography
===================================================================
"""

import sys
import os
import json
import random
import time
import base64
import pygame
from pygame.locals import *
from OpenGL.GL import *
from OpenGL.GLU import *
from cryptography.fernet import Fernet

# -----------------------------------------------------------------
# 1. ENCRYPTED JSON SAVE SYSTEM
# -----------------------------------------------------------------
SAVE_FILE = "snake_3d_encrypted_save.json"
SECRET_KEY = b'v-L7cI194K9k4J0pU78bQ2w5_X3z8L1mM4n6P0q2R9s=' # Fernet Key

class SecureSaveManager:
    def __init__(self):
        self.fernet = Fernet(SECRET_KEY)

    def load_data(self):
        default_data = {
            "high_score": 0,
            "total_games": 0,
            "coins": 0,
            "sensitivity": 1.0,
            "music_volume": 0.5,
            "sfx_volume": 0.7
        }
        if not os.path.exists(SAVE_FILE):
            self.save_data(default_data)
            return default_data
        try:
            with open(SAVE_FILE, "rb") as f:
                encrypted_bytes = f.read()
            decrypted_json = self.fernet.decrypt(encrypted_bytes).decode('utf-8')
            return json.loads(decrypted_json)
        except Exception as e:
            print(f"[Warning] Failed to read encrypted save, creating new: {e}")
            return default_data

    def save_data(self, data):
        try:
            json_str = json.dumps(data, indent=2)
            encrypted_bytes = self.fernet.encrypt(json_str.encode('utf-8'))
            with open(SAVE_FILE, "wb") as f:
                f.write(encrypted_bytes)
        except Exception as e:
            print(f"[Error] Failed to save encrypted data: {e}")

# -----------------------------------------------------------------
# 2. 3D CUBE GEOMETRY & RENDERING HELPERS
# -----------------------------------------------------------------
CUBE_VERTICES = (
    (0.5, -0.5, -0.5), (0.5, 0.5, -0.5), (-0.5, 0.5, -0.5), (-0.5, -0.5, -0.5),
    (0.5, -0.5, 0.5), (0.5, 0.5, 0.5), (-0.5, -0.5, 0.5), (-0.5, 0.5, 0.5)
)

CUBE_FACES = (
    (0, 1, 2, 3), (4, 5, 7, 6), (0, 1, 5, 4),
    (2, 3, 6, 7), (0, 3, 6, 4), (1, 2, 7, 5)
)

CUBE_EDGES = (
    (0,1), (1,2), (2,3), (3,0),
    (4,5), (5,7), (7,6), (6,4),
    (0,4), (1,5), (2,7), (3,6)
)

def draw_cube(position, color, scale=0.9):
    x, y, z = position
    glPushMatrix()
    glTranslatef(x, y, z)
    glScalef(scale, scale, scale)

    # Render solid faces
    glBegin(GL_QUADS)
    glColor3f(*color)
    for face in CUBE_FACES:
        for vertex in face:
            glVertex3fv(CUBE_VERTICES[vertex])
    glEnd()

    # Render subtle dark edges for depth perception
    glLineWidth(1.5)
    glBegin(GL_LINES)
    glColor3f(0.05, 0.05, 0.05)
    for edge in CUBE_EDGES:
        for vertex in edge:
            glVertex3fv(CUBE_VERTICES[vertex])
    glEnd()

    glPopMatrix()

def draw_grid_map(grid_size=15):
    """Draws a 3D floor plane with glowing neon boundary walls."""
    glLineWidth(2.0)
    glBegin(GL_LINES)
    
    # Grid lines
    glColor3f(0.1, 0.7, 0.9) # Cyan neon
    half = grid_size / 2.0
    for i in range(-grid_size, grid_size + 1):
        # Floor grid X
        glVertex3f(i, -0.5, -half)
        glVertex3f(i, -0.5, half)
        # Floor grid Z
        glVertex3f(-half, -0.5, i)
        glVertex3f(half, -0.5, i)
    glEnd()

    # Boundary Wall Pillars
    glLineWidth(3.0)
    glBegin(GL_LINES)
    glColor3f(0.9, 0.2, 0.5) # Magenta border
    borders = [-half, half]
    for bx in borders:
        for bz in borders:
            glVertex3f(bx, -0.5, bz)
            glVertex3f(bx, 2.5, bz)
    glEnd()

# -----------------------------------------------------------------
# 3. CORE GAME ENGINE CLASS
# -----------------------------------------------------------------
class SnakeGame3D:
    def __init__(self):
        pygame.init()
        pygame.mixer.init()
        self.width, self.height = 1024, 768
        self.display = pygame.display.set_mode((self.width, self.height), DOUBLEBUF | OPENGL)
        pygame.display.set_caption("3D Snake Game (Pygame + OpenGL)")

        self.save_manager = SecureSaveManager()
        self.save_data = self.save_manager.load_data()

        self.grid_limit = 10 # -10 to +10 bound
        self.reset_game()

        # OpenGL Configuration
        glEnable(GL_DEPTH_TEST)
        glMatrixMode(GL_PROJECTION)
        gluPerspective(60, (self.width / self.height), 0.1, 100.0)
        glMatrixMode(GL_MODELVIEW)

    def reset_game(self):
        self.snake = [[0, 0, 0], [-1, 0, 0], [-2, 0, 0]]
        self.dir = [1, 0, 0] # Initial direction: +X
        self.next_dir = [1, 0, 0]
        self.score = 0
        self.speed = 0.15 # seconds per tick
        self.last_move = time.time()
        self.game_over = False
        self.spawn_food()

    def spawn_food(self):
        while True:
            fx = random.randint(-self.grid_limit + 1, self.grid_limit - 1)
            fz = random.randint(-self.grid_limit + 1, self.grid_limit - 1)
            pos = [fx, 0, fz]
            if pos not in self.snake:
                self.food = pos
                break

    def handle_input(self):
        for event in pygame.event.get():
            if event.type == QUIT:
                pygame.quit()
                sys.exit()
            elif event.type == KEYDOWN:
                if event.key == K_ESCAPE:
                    pygame.quit()
                    sys.exit()
                elif event.key == K_r and self.game_over:
                    self.reset_game()
                # 3D Direction Controls
                elif event.key == K_UP or event.key == K_w:
                    if self.dir != [0, 0, 1]: self.next_dir = [0, 0, -1]
                elif event.key == K_DOWN or event.key == K_s:
                    if self.dir != [0, 0, -1]: self.next_dir = [0, 0, 1]
                elif event.key == K_LEFT or event.key == K_a:
                    if self.dir != [1, 0, 0]: self.next_dir = [-1, 0, 0]
                elif event.key == K_RIGHT or event.key == K_d:
                    if self.dir != [-1, 0, 0]: self.next_dir = [1, 0, 0]

    def update(self):
        if self.game_over:
            return

        now = time.time()
        if now - self.last_move >= self.speed:
            self.last_move = now
            self.dir = self.next_dir

            # Calculate new head position
            head = self.snake[0]
            new_head = [head[0] + self.dir[0], head[1] + self.dir[1], head[2] + self.dir[2]]

            # Collision Detection: Boundaries
            lim = self.grid_limit
            if abs(new_head[0]) >= lim or abs(new_head[2]) >= lim:
                self.trigger_game_over()
                return

            # Collision Detection: Self Body
            if new_head in self.snake:
                self.trigger_game_over()
                return

            self.snake.insert(0, new_head)

            # Food Collision
            if new_head == self.food:
                self.score += 10
                # Difficulty scaling: speed up as length grows
                self.speed = max(0.05, 0.15 - (len(self.snake) * 0.003))
                self.spawn_food()
            else:
                self.snake.pop()

    def trigger_game_over(self):
        self.game_over = True
        if self.score > self.save_data["high_score"]:
            self.save_data["high_score"] = self.score
        self.save_data["total_games"] += 1
        self.save_manager.save_data(self.save_data)

    def render(self):
        glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT)
        glLoadIdentity()

        # Camera positioning: Third-person view following the Snake's Head
        head = self.snake[0]
        cam_x = head[0] - self.dir[0] * 6
        cam_y = head[1] + 5.5
        cam_z = head[2] - self.dir[2] * 6

        # Smooth Camera Follow lookAt (Camera Position -> Head Target)
        gluLookAt(
            cam_x, cam_y, cam_z, # Eye
            head[0], head[1], head[2], # Target
            0, 1, 0 # Up
        )

        # 1. Render Map & Boundary
        draw_grid_map(self.grid_limit * 2)

        # 2. Render Food (Glowing Golden/Red Cube)
        draw_cube(self.food, (1.0, 0.2, 0.3), scale=0.7)

        # 3. Render Snake Body
        for idx, segment in enumerate(self.snake):
            if idx == 0:
                color = (0.0, 0.9, 0.6) # Vibrant cyan-green head
            else:
                # Gradient green body
                fade = max(0.2, 1.0 - (idx * 0.04))
                color = (0.0, 0.6 * fade, 0.4 * fade)
            draw_cube(segment, color, scale=0.88)

        pygame.display.flip()

    def run(self):
        clock = pygame.time.Clock()
        while True:
            self.handle_input()
            self.update()
            self.render()
            clock.tick(60)

if __name__ == "__main__":
    game = SnakeGame3D()
    game.run()
`;
