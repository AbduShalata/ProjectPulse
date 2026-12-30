using Microsoft.AspNetCore.Mvc;
using ProjectPulse.Api.DTOs;
using ProjectPulse.Api.Models;
using ProjectPulse.Api.Services;

namespace ProjectPulse.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;

    public ProjectsController(IProjectService projectService)
    {
        _projectService = projectService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(List<ProjectListItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<ProjectListItemDto>>> GetProjects(
        [FromQuery] ProjectStatus? status = null,
        [FromQuery] string? search = null,
        [FromQuery] int? clientId = null)
    {
        var projects = await _projectService.GetProjectsAsync(status, search, clientId);
        return Ok(projects);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ProjectDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProjectDetailDto>> GetProjectById(int id)
    {
        var project = await _projectService.GetProjectByIdAsync(id);
        return Ok(project);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ProjectDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ProjectDetailDto>> CreateProject([FromBody] CreateProjectRequest request)
    {
        var created = await _projectService.CreateProjectAsync(request);
        return CreatedAtAction(nameof(GetProjectById), new { id = created.Id }, created);
    }

    [HttpPatch("{id:int}/status")]
    [ProducesResponseType(typeof(ProjectDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProjectDetailDto>> UpdateStatus(int id, [FromBody] UpdateProjectStatusRequest request)
    {
        var updated = await _projectService.UpdateProjectStatusAsync(id, request);
        return Ok(updated);
    }

    [HttpPost("{id:int}/milestones")]
    [ProducesResponseType(typeof(ProjectDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProjectDetailDto>> AddMilestone(int id, [FromBody] CreateMilestoneRequest request)
    {
        var updated = await _projectService.AddMilestoneAsync(id, request);
        return CreatedAtAction(nameof(GetProjectById), new { id = updated.Id }, updated);
    }

    [HttpPatch("{projectId:int}/milestones/{milestoneId:int}")]
    [ProducesResponseType(typeof(ProjectDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProjectDetailDto>> UpdateMilestone(
        int projectId,
        int milestoneId,
        [FromBody] UpdateMilestoneRequest request)
    {
        var updated = await _projectService.UpdateMilestoneAsync(projectId, milestoneId, request);
        return Ok(updated);
    }
}
